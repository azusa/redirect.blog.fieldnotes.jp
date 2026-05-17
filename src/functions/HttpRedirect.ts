import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import * as fs from "fs";
import * as path from "path";

// URLマッピングをキャッシュ
let urlMappingCache: Map<string, string> | null = null;

async function loadUrlMapping(): Promise<Map<string, string>> {
    if (urlMappingCache) {
        return urlMappingCache;
    }

    const mappingFile = path.join(__dirname, '../../url_mapping.tsv');
    const fileContent = fs.readFileSync(mappingFile, 'utf-8');
    const lines = fileContent.trim().split('\n');
    
    const mapping = new Map<string, string>();
    
    // ヘッダー行をスキップして、データ行を処理
    for (let i = 1; i < lines.length; i++) {
        const [oldUrl, newUrl] = lines[i].split('\t');
        if (oldUrl && newUrl) {
            mapping.set(oldUrl, newUrl);
        }
    }
    
    urlMappingCache = mapping;
    return mapping;
}

export async function HttpRedirect(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
    try {
        const pathSegment = (request.params.path ?? '').split('/').filter(p => p).join('/');
        
        context.log(`Processing redirect for path: "${pathSegment}"`);
        
        // URLマッピングを読み込み
        const urlMapping = await loadUrlMapping();
        
        // マッピングから最長の前方一致で新しいURLを探す
        let newUrl: string | undefined;
        let matchedPath = '';

        for (const [oldUrl, mappedUrl] of urlMapping.entries()) {
            const isPrefixMatch = pathSegment === oldUrl || pathSegment.startsWith(`${oldUrl}/`);
            if (isPrefixMatch && oldUrl.length > matchedPath.length) {
                matchedPath = oldUrl;
                newUrl = mappedUrl;
            }
        }
        
        if (newUrl) {
            context.log(`Redirecting ${pathSegment} to ${newUrl} by prefix ${matchedPath}`);
            return {
                status: 301,
                headers: {
                    'Location': newUrl
                }
            };
        }
        
        context.log(`No mapping found for ${pathSegment}`);
        return {
            status: 302,
            headers: {
                'Location': 'https://log.fieldnotes.jp/blog/'
            }
        };
    } catch (error) {
        context.error(`Error in HttpRedirect: ${error}`);
        return {
            status: 500,
            body: 'Internal Server Error'
        };
    }
}

app.http('HttpRedirect', {
    methods: ['GET', 'POST'],
    authLevel: 'anonymous',
    route: '{*path}',
    handler: HttpRedirect
});
