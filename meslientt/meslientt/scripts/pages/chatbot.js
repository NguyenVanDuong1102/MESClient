const chatInput = document.querySelector(".chat-input textarea");
const sendChatBtn = document.querySelector(".chat-input span");
const chatbox = document.querySelector(".chatbox");
const chatbotToggler = document.querySelector(".chatbot-toggler");
const divChatBot = document.getElementById("div_chat_bot");
let lang = sessionStorage.getItem('LANGUAGE');
let DB = 'SFCF02';
let SP = 'AP.CHATBOT_GET_SOLUTION';
const inputInitHeight = chatInput.scrollHeight;
let userMessage;

divChatBot.classList.toggle("show-chatbot")
const createChatLi = (message, className) => {
    const chatLi = document.createElement("li");
    chatLi.classList.add("chat", className);
    let chatContent = className === "outgoing" ? `<p></p>` : `<span class="icon-android"></span><p></p>`;
    chatLi.innerHTML = chatContent;
    chatLi.querySelector("p").textContent = message;
    return chatLi;
}

const generateResponseEC = async (incomingChatLi) => {
    const messageElement = incomingChatLi.querySelector("p");
    lang = sessionStorage.getItem('LANGUAGE');
    if (userMessage.toUpperCase().includes('AP') || userMessage.toUpperCase().includes('SFC') || userMessage.toUpperCase().includes('MES')) {
        DB = sessionStorage.getItem("DB_NAME");
        if (DB.substring(0, 3).toUpperCase() == 'SFC') {
            if (DB != 'SFCF02' && DB != 'SFCTEST') {
                SP = 'SFIS1.CHATBOT_GET_SOLUTION'
            }
        }
        else {
            SP = 'MES1.CHATBOT_GET_SOLUTION'
        }
        data_input = {
            'IN_DB': DB,
            'IN_SP': SP,
            'IN_EVENT': 'GET_SOLUTION',
            'IN_DATA': "{ 'EMP_NO':'" + sessionStorage.getItem("EMP_NO") + "', 'IP_CLIENT':'" + sessionStorage.getItem("IP_CLIENT") + "',  'LANGUAGE':'" + sessionStorage.getItem("IP_CLIENT") + "', 'USER_MESSAGE':'" + userMessage.replace(/\n/g, ' ') + "'}"
        }
        call_api(data_input)
            .then(async response => {
                if (response.Message.substring(0, 2).toUpperCase() == 'OK' && response.Code == '1') {
                    const dt = RemoveNull(response.Data);
                    if (dt.length > 0) {
                        if (lang == 'vi') {
                            messageElement.textContent = dt[0].VI_SOLUTION;
                        }
                        else if (lang == 'en') {
                            messageElement.textContent = dt[0].EN_SOLUTION;
                        }
                        else {
                            messageElement.textContent = dt[0].CH_SOLUTION;
                        }

                    } else {
                        messageElement.classList.add("error");
                        const languageData = await chatbot_loadLanguage(lang)
                        messageElement.textContent = languageData.chatbot.error2;
                    }
                } else {
                    messageElement.classList.add("error");
                    messageElement.textContent = response.Message;
                }
            })
            .catch(error => {
                messageElement.classList.add("error");
                messageElement.textContent = "Oops! Something went wrong. Please try again!"
            }).finally(() => chatbox.scrollTo(0, chatbox.scrollHeight))
    } else {
        messageElement.classList.add("error");
        const languageData = await chatbot_loadLanguage(lang)
        messageElement.textContent = languageData.chatbot.error1;
    }
}

const handleChat = () => {
    userMessage = chatInput.value.trim();
    if (!userMessage) return;
    chatInput.value = "";
    chatInput.style.height = `${inputInitHeight}px`;
    chatbox.appendChild(createChatLi(userMessage, "outgoing"));
    chatbox.scrollTo(0, chatbox.scrollHeight);
    setTimeout(() => {
        const incomingChatLi = createChatLi("Thinking...", "incoming");
        chatbox.appendChild(incomingChatLi);
        chatbox.scrollTo(0, chatbox.scrollHeight);
        generateResponseEC(incomingChatLi);
    }, 600)
}

chatInput.addEventListener("input", () => {
    chatInput.style.height = `${inputInitHeight}px`;
    chatInput.style.height = `${chatInput.scrollHeight}px`
})

chatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleChat();
    }
})

chatbotToggler.addEventListener("click", () => divChatBot.classList.toggle("show-chatbot"))
sendChatBtn.addEventListener("click", handleChat);

async function chatbot_loadLanguage(lang) {
    try {
        const response = await fetch(`assets/lang/${lang}.json`);
        const translations = await response.json();
        return translations;
    } catch (error) {
        console.error('Error loading language file:', error);
        return {};
    }
}