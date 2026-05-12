import config from '@/config'

// 豆包API响应类型
interface DoubaoResponse {
    id: string
    object: string
    created: number
    model: string
    choices: {
        index: number
        message: {
            role: string
            content: string
        }
        finish_reason: string
    }[]
    usage: {
        prompt_tokens: number
        completion_tokens: number
        total_tokens: number
    }
}

// 统一请求函数
export async function request<T = any>(url: string, data: any, options: Partial<UniApp.RequestOptions> = {}): Promise<T> {
    const res = await uni.request({
        url: `https://ark.cn-beijing.volces.com/api/v3${url}`,
        method: 'POST',
        header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.DOUBAO_API_KEY}`
        },
        data,
        ...options
    })

    if (res.statusCode !== 200) {
        throw new Error(`API请求失败: ${res.statusCode}`)
    }

    return res.data as T
}

// 聊天接口
export async function chatCompletion(messages: { role: string; content: string }[]) {
    return request<DoubaoResponse>('/chat/completions', {
        model: config.DOUBAO_MODEL,
        messages,
        temperature: 0.3,
        max_tokens: 2000
    })
}

// TTS接口
export async function textToSpeech(text: string, rate = 1.2) {
    return request<ArrayBuffer>('/audio/speech', {
        input: { text },
        voice: { name: 'zh-CN-XiaoxiaoNeural' },
        audioConfig: {
            audioEncoding: 'mp3',
            speakingRate: rate
        }
    }, {
        responseType: 'arraybuffer'
    })
}