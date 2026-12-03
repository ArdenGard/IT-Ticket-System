from fastapi import FastAPI, Depends, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from pathlib import Path
from database import get_db
from models import Chamado
from schemas import ChamadoCriar, ChamadoAtualizar


app = FastAPI()
STATIC_DIR = Path(__file__).resolve().parent / 'static'
app.mount('/static', StaticFiles(directory=STATIC_DIR), name='static')


@app.get('/', include_in_schema=False)
def inicio():
    return FileResponse(STATIC_DIR / 'index.html')

@app.post('/chamados', status_code=201)
def criar_chamado(dados: ChamadoCriar, db: Session = Depends(get_db)):
    novo_chamado = Chamado(**dados.model_dump())

    db.add(novo_chamado)
    db.commit()
    db.refresh(novo_chamado)

    return novo_chamado

@app.get('/chamados')
def lista_chamados(db: Session = Depends(get_db)):
    chamados = db.query(Chamado).all()
    return chamados

@app.put('/chamados/{id}')
def atualizar_chamado(id: int, dados: ChamadoAtualizar, db: Session = Depends(get_db)):
    chamado = db.query(Chamado).filter(Chamado.id == id).first()

    if not chamado:
        raise HTTPException(status_code=404, detail='Chamado não encontrado')

    chamado.status = dados.status

    db.commit()
    db.refresh(chamado)

    return chamado

@app.delete('/chamados/{id}')
def deletar_chamados(id: int,db: Session = Depends(get_db)):
    chamado = db.query(Chamado).filter(Chamado.id == id).first()

    if not chamado:
        raise HTTPException(status_code=404, detail='Chamado não encontrado')

    db.delete(chamado)
    db.commit()

    return {'mensagem': 'Chamado excluido com sucesso'}
