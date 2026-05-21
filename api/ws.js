export const config = {
    runtime: 'edge'
}

export default async function handler(req) {

    const upgrade = req.headers.get(
        'upgrade'
    )

    if (upgrade !== 'websocket') {

        return new Response(
            'websocket required',
            { status: 400 }
        )
    }

    return fetch(
        'https://old-snow-797a.hosseind600.workers.dev',
        req
    )
}