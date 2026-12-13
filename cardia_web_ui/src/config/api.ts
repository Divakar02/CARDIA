const protocol = window.location.protocol;
const hostname = window.location.hostname;

// local llm of lm studio backend 
const LOCAL_LLM_PORT = 8000;

export const API_BASE_URL = `${protocol}//${hostname}:${LOCAL_LLM_PORT}`;
