from pydantic import BaseModel

class ChamadoCriar(BaseModel):
    solicitante : str
    titulo : str
    descricao : str
    prioridade : str

class ChamadoAtualizar(BaseModel):
    status : str