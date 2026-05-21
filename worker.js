export default {

    async fetch(request) {

        if (
            request.headers.get(
                'Upgrade'
            ) !== 'websocket'
        ) {

            return new Response(
                'websocket required',
                { status: 400 }
            )
        }

        const pair = new WebSocketPair()

        const client = pair[0]
        const server = pair[1]

        server.accept()

        server.addEventListener(
            'message',
            async event => {

                try {

                    const packet = JSON.parse(
                        event.data
                    )

                    if (
                        packet.type !== 'fetch'
                    ) {
                        return
                    }

                    const response = await fetch(
                        packet.url,
                        {
                            method:
                                packet.method || 'GET',

                            headers:
                                packet.headers || {},

                            body:
                                packet.body
                                    ? atob(packet.body)
                                    : null
                        }
                    )

                    const arrayBuffer =
                        await response.arrayBuffer()

                    const bytes =
                        new Uint8Array(arrayBuffer)

                    let binary = ''

                    for (
                        let i = 0;
                        i < bytes.byteLength;
                        i++
                    ) {
                        binary += String.fromCharCode(
                            bytes[i]
                        )
                    }

                    server.send(
                        JSON.stringify({
                            type: 'response',
                            status: response.status,
                            body: btoa(binary)
                        })
                    )

                } catch (e) {

                    server.send(
                        JSON.stringify({
                            type: 'error',
                            error: e.toString()
                        })
                    )
                }
            }
        )

        return new Response(null, {
            status: 101,
            webSocket: client
        })
    }
}