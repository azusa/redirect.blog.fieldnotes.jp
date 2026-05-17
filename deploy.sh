#!/bin/bash

# CentOS 用 Azure Functions デプロイスクリプト

set -e

echo "=== Azure Functions デプロイセットアップ ==="

# 1. Node.js と npm のインストール確認
echo "Node.js と npm をインストール中..."
if ! command -v node &> /dev/null; then
    sudo yum install -y nodejs npm
fi

echo "Node.js version: $(node --version)"
echo "npm version: $(npm --version)"

# 2. Azure CLI のインストール確認
echo "Azure CLI をインストール中..."
if ! command -v az &> /dev/null; then
    sudo rpm --import https://packages.microsoft.com/keys/microsoft.asc
    sudo sh -c 'echo -e "[azure-cli]\nname=Azure CLI\nbaseurl=https://packages.microsoft.com/yumrepos/azure-cli\nenabled=1\ngpgcheck=1\ngpgkey=https://packages.microsoft.com/keys/microsoft.asc" > /etc/yum.repos.d/azure-cli.repo'
    sudo yum install -y azure-cli
fi

echo "Azure CLI version: $(az --version)"

# 3. Azure Functions Core Tools のインストール確認
echo "Azure Functions Core Tools をインストール中..."
if ! command -v func &> /dev/null; then
    npm install -g azure-functions-core-tools@4
fi

# 4. プロジェクト依存関係をインストール
echo "プロジェクト依存関係をインストール中..."
npm install

# 5. ビルド
echo "プロジェクトをビルド中..."
npm run build

# 6. ビルド成果物確認
echo "ビルド成果物を確認中..."
if [ -f "dist/url_mapping.tsv" ]; then
    echo "✓ url_mapping.tsv が正常にコピーされました"
else
    echo "✗ エラー: url_mapping.tsv が dist/ に見つかりません"
    exit 1
fi

# 7. Azure にログイン
echo "Azure にログイン中..."
az login

# 8. デプロイ情報の入力
read -p "Function App 名を入力してください (例: redirect-blog-fieldnotes-jp): " FUNCTION_APP_NAME
read -p "リソースグループ名を入力してください (例: RGRedirectBlogFieldnotesJp): " RESOURCE_GROUP
read -p "リージョンを入力してください (例: japanwest): " REGION

# 9. Azure にデプロイ
echo "Azure Functions にデプロイ中..."
func azure functionapp publish "$FUNCTION_APP_NAME"

echo "✓ デプロイが完了しました！"
echo "Function App URL: https://${FUNCTION_APP_NAME}.azurewebsites.net"
