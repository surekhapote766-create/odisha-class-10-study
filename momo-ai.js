const aiConnect = document.querySelector('#connect-ai');
const aiClear = document.querySelector('#clear-chat');
const momoForm = document.querySelector('#chat-form');
const chapterHelp = momoForm.onsubmit;
const momoHistory = [];
let pendingSdk;
let momoConnected = false;

function momoLine(speaker, text) {
  const line = document.createElement('p');
  const name = document.createElement('strong');
  const body = document.createElement('span');
  name.textContent = speaker;
  body.textContent = text;
  line.append(name, body);
  log.append(line);
  log.scrollTop = log.scrollHeight;
  return body;
}

function loadMomoSdk() {
  if (!pendingSdk) {
    pendingSdk = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://js.puter.com/v2/';
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        pendingSdk = undefined;
        reject(new Error('Puter SDK unavailable'));
      };
      document.head.append(script);
    });
  }
  return pendingSdk;
}

aiConnect.onclick = async () => {
  aiConnect.disabled = true;
  try {
    if (!window.puter) {
      await loadMomoSdk();
      if (!window.puter.auth.isSignedIn()) {
        aiConnect.textContent = 'Puterରେ ପ୍ରବେଶ କରନ୍ତୁ';
        return;
      }
    } else if (!window.puter.auth.isSignedIn()) {
      await window.puter.auth.signIn();
    }
    momoConnected = window.puter.auth.isSignedIn();
    aiConnect.hidden = momoConnected;
    if (momoConnected) momoLine('ମୋମୋ', 'ମୁଁ ପ୍ରସ୍ତୁତ। ଯେକୌଣସି ବିଷୟରେ ପ୍ରଶ୍ନ ଲେଖନ୍ତୁ।');
  } catch {
    momoLine('ମୋମୋ', 'ଏଆଇ ସହ ଯୋଡ଼ିହେଲା ନାହିଁ। ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।');
  } finally {
    aiConnect.disabled = false;
  }
};

aiClear.onclick = () => {
  momoHistory.length = 0;
  log.replaceChildren();
};

momoForm.onsubmit = async event => {
  event.preventDefault();
  const input = momoForm.elements.message;
  const submit = momoForm.querySelector('button');
  const message = input.value.trim();
  if (!message || submit.disabled) return;
  if (!momoConnected || !window.puter.auth.isSignedIn()) {
    momoConnected = false;
    aiConnect.hidden = false;
    chapterHelp(event);
    return;
  }
  input.value = '';
  submit.disabled = true;
  aiClear.disabled = true;
  momoLine('ଆପଣ', message);
  const reply = momoLine('ମୋମୋ', 'ଉତ୍ତର ତିଆରି ହେଉଛି…');
  try {
    const system = {
      role: 'system',
      content: 'You are Momo, a friendly general-purpose assistant in Cherry Study. Answer in natural Odia. Preserve useful proper names, equations and code. Help with topics beyond school, offer step-by-step reasoning where useful, and say when uncertain. Use plain text and short paragraphs. You cannot browse the web or take actions.'
    };
    const current = byId(location.hash.split('/')[1]);
    const related = matches(message)[0] || current;
    const messages = [system];
    if (related) messages.push({
      role: 'system',
      content: 'Optional curriculum reference for relevant study questions: '+[related.odia, related.idea, related.detail, related.example].join('\n')
    });
    messages.push(...momoHistory, {role:'user', content:message});
    const result = await window.puter.ai.chat(messages, {model:'gpt-6-luna', normalize:true});
    const answer = result?.message?.content?.trim();
    if (!answer) throw new Error('Empty model answer');
    reply.textContent = answer;
    momoHistory.push({role:'user', content:message}, {role:'assistant', content:answer.slice(0,6000)});
    if (momoHistory.length > 12) momoHistory.splice(0, momoHistory.length-12);
  } catch {
    reply.textContent = 'ଏବେ ଏଆଇ ଉତ୍ତର ମିଳୁନାହିଁ। Puterର ପ୍ରବେଶ ଓ ବ୍ୟବହାର ସୀମା ଯାଞ୍ଚ କରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।';
    if (!input.value) input.value = message;
  } finally {
    submit.disabled = false;
    aiClear.disabled = false;
    log.scrollTop = log.scrollHeight;
  }
};
