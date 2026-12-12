import os
from dotenv import load_dotenv
from google import genai

load_dotenv()


def main() -> None:
    project_id = os.getenv("GCP_PROJECT_ID", "estafazero-devfest-2026")
    location = os.getenv("GCP_LOCATION", "global")
    model_id = os.getenv("GEMMA_MODEL_ID", "gemma-4-26b-a4b-it-maas")

    print(f"=== Conectando a Vertex AI (project={project_id}, location={location}) ===")
    client = genai.Client(vertexai=True, project=project_id, location=location)

    print(f"=== Probando inferencia con: {model_id} ===")
    response = client.models.generate_content(
        model=model_id,
        contents="Responde únicamente con la palabra: OPERATIVO",
    )
    print("Respuesta:", response.text.strip())


if __name__ == "__main__":
    main()
