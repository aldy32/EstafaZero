from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "EstafaZero API"
    app_env: str = "development"
    use_vertex_ai: bool = True
    gcp_project_id: str = "estafazero-devfest-2026"
    gcp_location: str = "global"
    gemma_model_id: str = "gemma-4-26b-a4b-it-maas"
    gemini_api_key: str = ""
    gemma_timeout_seconds: float = 25.0
    allowed_origins: str = "http://localhost:3000,http://localhost:5173"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]


settings = Settings()
