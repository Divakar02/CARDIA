import requests


class LMStudioClient:
    def __init__(
        self,
        model: str,
        base_url: str = "http://localhost:1234/v1",
        timeout: int = 60
    ):
        self.model = model
        self.base_url = base_url
        self.timeout = timeout

    def chat(self, messages: list[dict], temperature: float = 0.4) -> str:
        """
        OpenAI-compatible Chat Completion for LM Studio
        """

        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": temperature,
            "stream": False
        }

        response = requests.post(
            f"{self.base_url}/chat/completions",
            json=payload,
            timeout=self.timeout
        )

        response.raise_for_status()
        data = response.json()

        return data["choices"][0]["message"]["content"]
