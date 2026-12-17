"""Ponto de entrada no Streamlit Community Cloud. Executar com streamlit run app.py."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path

import streamlit as st


def montar_aplicativo():
    # O Community Cloud pode manter a importação da versão anterior entre
    # execuções. Ler o montador do checkout atual sem trocar o módulo de
    # outras sessões, que podem estar calculando em paralelo.
    spec = spec_from_file_location("catalogo_local", Path(__file__).with_name("catalogo.py"))
    if spec is None or spec.loader is None:
        raise ImportError("Montador do catálogo indisponível.")
    modulo = module_from_spec(spec)
    spec.loader.exec_module(modulo)
    html = modulo.montar()
    if "const Corte=" not in html or "const Projeto=" not in html or "function renderZones(" not in html or "const Fall=" not in html or "function renderFall(" not in html or "const Multi=" not in html or "function resetMultiView(" not in html:
        raise ValueError("Atualização incompleta. Recarregue a página após a publicação.")
    return html


st.set_page_config(page_title="Linha de vida horizontal", page_icon="📐", layout="wide",
                   initial_sidebar_state="collapsed")
# O código da interface é estático e versionado. Fichas importadas pelo visitante
# são tratadas localmente no navegador, sem envio ou compartilhamento de estado.
st.html("""<style>
  [data-testid="stMainBlockContainer"] {padding: 3.9rem .55rem 1rem; max-width: 1550px;}
  [data-testid="stMainBlockContainer"] iframe {border:0;}
</style>""")
try:
    tela = montar_aplicativo()
except (OSError, ValueError, TypeError, KeyError, ImportError) as erro:
    st.error(f"Falha ao preparar o catálogo. Confira os arquivos em src/. {erro}")
    st.stop()
st.iframe(tela, height="content", width="stretch", alt="Cálculo e seleção de linha de vida")
st.download_button("Baixar versão offline em HTML", data=tela.encode("utf-8"),
                   file_name="linha-de-vida-v8.html", mime="text/html", on_click="ignore")
