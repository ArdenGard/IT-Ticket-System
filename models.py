from sqlalchemy import Column, Integer, String, Text, DateTime,func
from database import Base

class Chamado(Base):
    __tablename__ = 'chamados'

    id = Column(Integer, primary_key=True)
    solicitante = Column(String(60))
    titulo = Column(String(150))
    descricao = Column(Text)
    prioridade = Column(String(25))
    status = Column(String(25), server_default='aberto')
    criado_em = Column(DateTime, server_default=func.now())
