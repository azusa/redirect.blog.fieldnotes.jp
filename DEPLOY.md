# Azure デプロイガイド

## セットアップ手順

このプロジェクトを Azure Functions にデプロイするための手順です。

### 1. 前提条件
- CentOS 環境
- sudo 権限
- Azure サブスクリプション

### 2. 自動セットアップ（推奨）

スクリプトを実行する場合：

```bash
chmod +x deploy.sh
./deploy.sh
```

このスクリプトが以下の処理を自動実行します：
- Node.js と npm のインストール
- Azure CLI のインストール
- Azure Functions Core Tools のインストール
- プロジェクトのビルド
- Azure へのデプロイ

### 3. 手動セットアップ

#### 3.1 Node.js と npm をインストール

```bash
sudo yum install -y nodejs npm
```

#### 3.2 Azure CLI をインストール

```bash
sudo rpm --import https://packages.microsoft.com/keys/microsoft.asc
sudo sh -c 'echo -e "[azure-cli]\nname=Azure CLI\nbaseurl=https://packages.microsoft.com/yumrepos/azure-cli\nenabled=1\ngpgcheck=1\ngpgkey=https://packages.microsoft.com/keys/microsoft.asc" > /etc/yum.repos.d/azure-cli.repo'
sudo yum install -y azure-cli
```

#### 3.3 Azure Functions Core Tools をインストール

```bash
sudo npm install -g azure-functions-core-tools@4
```

#### 3.4 プロジェクト依存関係をインストール

```bash
npm install
```

#### 3.5 ビルド

```bash
npm run build
```

`url_mapping.tsv` が `dist/` フォルダにコピーされることを確認してください。

```bash
ls -la dist/url_mapping.tsv
```

#### 3.6 Azure にログイン

```bash
az login
```

#### 3.7 デプロイ

```bash
func azure functionapp publish <FUNCTION_APP_NAME>
```

`<FUNCTION_APP_NAME>` は以下の情報から取得できます：
- Function App 名を入力してください (例: redirect-blog-fieldnotes-jp)

### 4. デプロイ後の確認

デプロイが完了したら、以下のURLでテストできます：

```
https://<FUNCTION_APP_NAME>.azurewebsites.net/api/HttpRedirect?slug=ssh-agent-forwarding-on-vscode
```

正常に機能している場合は、対応する URL に 301 リダイレクトされます。

### 5. トラブルシューティング

#### ビルドエラー
```bash
npm run clean
npm install
npm run build
```

#### url_mapping.tsv が見つからない
ビルド成果物を確認：
```bash
ls -la dist/url_mapping.tsv
```

見つからない場合は、以下を実行して手動コピー：
```bash
cp url_mapping.tsv dist/
```

#### Azure デプロイエラー
```bash
# 現在の認証状況確認
az account show

# 再度ログイン
az login

# リソースグループ確認
az group list --output table
```

#### ローカルでテスト
```bash
npm start
```

その後、別のターミナルで：
```bash
curl http://localhost:7071/api/HttpRedirect
```

## リソース

- [Azure Functions の公式ドキュメント](https://docs.microsoft.com/ja-jp/azure/azure-functions/)
- [Azure Functions Core Tools](https://github.com/Azure/azure-functions-core-tools)
- [Node.js での Azure Functions](https://docs.microsoft.com/ja-jp/azure/azure-functions/functions-reference-node)
