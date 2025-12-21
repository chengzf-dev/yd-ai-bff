#!/bin/bash

if [ -z "$1" ]; then
    echo "❌ Environment parameter is required! Please use: ./build.sh [development|production|test]"
    exit 1
fi

ENV=$1
ENV_FILE=".env.$ENV"

if [ ! -f "$ENV_FILE" ]; then
    echo "❌ Environment file $ENV_FILE does not exist!"
    exit 1
fi

# 清理旧的构建文件
echo "🧹 Cleaning up old build files..."

rm -rf dist/
rm -rf .aws-sam/
rm -rf layer/

# 创建必要的目录
mkdir -p dist/
mkdir -p layer/nodejs

# 2. Build the function code
echo "🔨 Building function code..."
rm -rf dist
npm run build

# Copy the generated Prisma Client engine to dist
# tsc compiles the TS files in generated/client to dist/generated/client
# but we need to manually copy the binary engine
echo "📦 Copying Prisma engine and client to dist..."
mkdir -p dist/generated/client
# Copy EVERYTHING from generated/client to dist/generated/client
# This includes index.js, default.js, package.json, and the engines
cp -r generated/client/* dist/generated/client/

echo "🔍 Verifying dist/generated/client:"
ls -F dist/generated/client/

# 3. Create the layer with production dependencies
echo "📦 Creating layer..."
# Clean up previous build artifacts for layer
rm -rf layer/nodejs/node_modules
rm -rf layer/nodejs/package.json
rm -rf layer/nodejs/yarn.lock

# Prepare nodejs directory for the layer
mkdir -p layer/nodejs
cp package.json layer/nodejs/
# If you have yarn.lock, copy it too
if [ -f yarn.lock ]; then
    cp yarn.lock layer/nodejs/
fi

# Create Makefile for SAM to build the layer
# We don't need the complex .prisma handling anymore because the client is bundled in the function code
# But we still need @prisma/client (the package) in the layer as it provides the runtime library
cat <<EOF > layer/Makefile
build-NodeModulesLayer:
	mkdir -p \$(ARTIFACTS_DIR)/nodejs
	cp nodejs/package.json \$(ARTIFACTS_DIR)/nodejs/
	cp nodejs/yarn.lock \$(ARTIFACTS_DIR)/nodejs/
	cd \$(ARTIFACTS_DIR)/nodejs && yarn install --production
	
	# Verify @prisma/client is present
	echo "🔍 Verifying @prisma/client:"
	ls -Fd \$(ARTIFACTS_DIR)/nodejs/node_modules/@prisma/client/ || echo "❌ @prisma/client not found"
EOF

echo "🚀 Running sam build..."
sam build --skip-pull-image

if [ $? -eq 0 ]; then
    if [ "$ENV" = "production" ] || [ "$ENV" = "test" ]; then
        echo "🚀 Deploying to production..."
        sam deploy
    else
        echo "🌍 Starting local API..."
        sam local start-api --warm-containers EAGER
    fi
else
    echo "❌ Sam build failed!"
    exit 1
fi