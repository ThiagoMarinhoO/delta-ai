(async function () {
    // Captura o ID do assistente do atributo data-assistant
    // const assistantId = document.currentScript.getAttribute('data-assistant') || 'default';

    // Cria o container do chat
    const chatContainer = document.createElement('div');
    chatContainer.innerHTML = `
        <style>
            #delta-widget {
                position: fixed;
                bottom: 20px;
                right: 20px;
                width: 320px;
                height: 420px;
                background: #fff;
                border-radius: 12px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.1);
                font-family: sans-serif;
                display: flex;
                flex-direction: column;
                overflow: hidden;
                z-index: 99999;
            }
            #delta-header {
                background: #212121;
                color: white;
                padding: 10px;
                text-align: center;
                font-weight: 600;
            }
            #delta-messages {
                flex: 1;
                padding: 10px;
                overflow-y: auto;
            }
            .delta-message {
                margin-bottom: 8px;
                padding: 8px 10px;
                border-radius: 8px;
                max-width: 80%;
            }
            .delta-user {
                background: #e0e7ff;
                align-self: flex-end;
            }
            .delta-bot {
                background: #f3f4f6;
                align-self: flex-start;
            }
            #delta-input-area {
                display: flex;
                border-top: 1px solid #eee;
            }
            #delta-input {
                flex: 1;
                border: none;
                padding: 10px;
                outline: none;
            }
            #delta-send {
                background: #212121;
                color: white;
                border: none;
                padding: 0 16px;
                cursor: pointer;
            }
        </style>
        <div id="delta-widget">
            <div id="delta-header">Assistente Virtual</div>
            <div id="delta-messages"></div>
            <div id="delta-input-area">
                <input id="delta-input" type="text" placeholder="Digite sua mensagem..." />
                <button id="delta-send">Enviar</button>
            </div>
        </div>
    `;

    document.body.appendChild(chatContainer);

    const API_URL = "http://localhost:8000/api/chat/stream";
    let chatId = localStorage.getItem('chatId');
    let messages = JSON.parse(localStorage.getItem('messages') || '[]');

    const messagesDiv = document.getElementById('delta-messages');
    const input = document.getElementById('delta-input');
    const sendBtn = document.getElementById('delta-send');

    // Restaura histórico ao abrir
    messages.forEach(msg => appendMessage(msg.content, msg.type === 'prompt' ? 'user' : 'bot'));

    function appendMessage(text, type) {
        const msg = document.createElement('div');
        msg.classList.add('delta-message', type === 'user' ? 'delta-user' : 'delta-bot');
        msg.textContent = text;
        messagesDiv.appendChild(msg);
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }

    async function sendMessage() {
        const text = input.value.trim();
        if (!text) return;

        appendMessage(text, 'user');
        input.value = '';

        messages.push({ type: 'prompt', content: text });
        localStorage.setItem('messages', JSON.stringify(messages));

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: chatId, message: [{ type: 'prompt', content: text }] }),
            });

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let reply = '';

            const botMsg = document.createElement('div');
            botMsg.classList.add('delta-message', 'delta-bot');
            botMsg.textContent = '';
            messagesDiv.appendChild(botMsg);

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                const chunk = decoder.decode(value, { stream: true });
                reply += chunk;
                botMsg.textContent += chunk;
                messagesDiv.scrollTop = messagesDiv.scrollHeight;
            }

            // Atualiza o histórico
            messages.push({ type: 'response', content: reply });
            localStorage.setItem('messages', JSON.stringify(messages));

            console.log(response);
            console.log(response.headers.get('X-Chat-Id'));
            const newChatId = response.headers.get('X-Chat-Id');
            console.log('Received Chat ID from header:', newChatId);
            if (newChatId && !chatId) {
                chatId = newChatId;
                localStorage.setItem('chatId', chatId);
            }
        } catch (e) {
            appendMessage('Erro de conexão com o servidor.', 'bot');
        }
    }

    sendBtn.addEventListener('click', sendMessage);
    input.addEventListener('keypress', e => e.key === 'Enter' && sendMessage());

})();
