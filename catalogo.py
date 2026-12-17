"""Lê somente os arquivos do repositório. Sem consultas externas ou entradas do usuário."""
from __future__ import annotations

import json
import math
from pathlib import Path
from urllib.parse import urlsplit


BASE = Path(__file__).resolve().parent / "src"


def exigir(condicao, erro):
    if not condicao:
        raise ValueError(erro)


def texto(nome: str) -> str:
    return (BASE / nome).read_text(encoding="utf-8")


def validar_fichas(fichas: list[dict]) -> None:
    ids = set()
    for ficha in fichas:
        for campo in ["id", "marca", "modelo", "grupo", "dados", "limite", "fonte", "local"]:
            exigir(isinstance(ficha.get(campo), str) and ficha[campo].strip(), f"Campo ausente em {campo}")
        codigo = ficha["id"]
        exigir(codigo not in ids, f"Código repetido {codigo}")
        ids.add(codigo)
        for link in ["fonte", "site"]:
            if link in ficha:
                url = urlsplit(ficha[link])
                exigir(url.scheme == "https" and url.hostname, f"Fonte inválida em {codigo}")
        if codigo in ("ultra-usl005600108", "ultra-usl0056ex150"):
            q = ficha.get("queda", {})
            exigir(isinstance(q, dict) and all(
                type(q.get(k)) in (int, float) and math.isfinite(q[k]) and q[k] > 0
                for k in ("length", "zlq", "minKg", "maxKg")
            ) and q["length"] < q["zlq"] and q["minKg"] <= q["maxKg"],
                f"Revisar o comprimento, a ZLQ e as massas em {codigo}")
        if "triagem" in ficha:
            t = ficha["triagem"]
            exigir(t.get("classe") in ("estropo", "sistema", "eficiencia", "cunha", "icamento"), codigo)
            exigir(t.get("declaracao") and t.get("fator"), f"Critério incompleto em {codigo}")
            if t["classe"] == "cunha":
                exigir(codigo == "tr-193837" and t["kits"] == ["57252", "57262"]
                       and t["rupturaMinima_kN"] == 30, "Revalidar a montagem Tractel")
            else:
                exigir("rupturaMinima_kN" not in t, f"Grandeza sem verificação em {codigo}")
    necessarios = {"dp-abs55c","ultra-usl005600108","ultra-usl0056ex150","bonier-loop","tr-193837","xenon"}
    exigir(necessarios <= ids, "Falta uma ficha vinculada à interface")


def validar_terminais(pacote: dict) -> None:
    """Valida fichas particulares que o responsável decidiu incluir no repositório."""
    exigir(pacote.get("formato") == "terminacoes-1" and isinstance(pacote.get("fichas"), list),
           "A biblioteca adicional deve vir de Salvar fichas JSON")
    def positivo(v):
        return type(v) in (int,float) and math.isfinite(v) and v > 0 and round(v,3) == v
    for ficha in pacote["fichas"]:
        codigo = ficha.get("modelo")
        exigir(isinstance(codigo,str) and codigo.strip() and len(codigo)<=100,"Modelo inválido")
        exigir(isinstance(ficha.get("documento"),str) and ficha["documento"].strip()
                and len(ficha["documento"])<=160, f"Falta o documento de {codigo}")
        exigir(ficha.get("unidade") in ("kN","tf","kgf") and positivo(ficha.get("valor")), codigo)
        exigir(ficha.get("tipo") in ("admissivel","minima","dupla","eficiencia","incerta","prova"), codigo)
        if ficha["tipo"]=="dupla":
            exigir(positivo(ficha.get("limite")) and ficha["limite"] <= ficha["valor"], codigo)
        if "fsIncluso" in ficha:
            exigir(positivo(ficha["fsIncluso"]), codigo)
        if "eta" in ficha:
            exigir(positivo(ficha["eta"]) and ficha["eta"]<=100, codigo)
        exigir(not(set(ficha)-{"modelo","documento","tipo","valor","unidade","limite","eta","fsIncluso"}),
               "Campos desconhecidos em "+codigo)


def serializar(dados) -> str:
    return json.dumps(dados, ensure_ascii=True, allow_nan=False, separators=(",", ":")).replace("<", r"\u003c")


def montar() -> str:
    fichas = json.loads(texto("montagens.json")) + json.loads(texto("catalogo-br.json"))
    validar_fichas(fichas)
    extras = json.loads(texto("fichas-locais.json"))
    validar_terminais(extras)
    dados = f"const products = {serializar(fichas)}\nconst extrasLocais = {serializar(extras)}\n"
    script = "\n".join([texto("tracado.js"),texto("mecanica.js"),texto("multivao.js"),texto("projeto.js"),texto("corte.js"),texto("retencao.js"),texto("criterios.js"),
                        texto("triagem.js"),dados,texto("painel.js"),texto("projeto-ui.js"),texto("retencao-ui.js"),texto("estudo.js"),texto("selecao.js")])
    modelo = texto("interface.html").replace("{{SELECAO}}",texto("selecao.html"))
    modelo = modelo.replace("{{RETENCAO}}", texto("retencao.html"))
    modelo = modelo.replace("{{CONFIGURACAO}}", texto("configuracao.html") + "\n").replace("{{FOLGA}}", texto("folga.html"))
    return modelo.replace("{{CSS}}",texto("estilos.css")).replace("{{JS}}",script)


if __name__ == "__main__":
    Path("index.html").write_text(montar(), encoding="utf-8")
