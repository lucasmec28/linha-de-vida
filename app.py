"""Ponto de entrada no Streamlit Community Cloud. Executar com streamlit run app.py."""
import streamlit as st
from catalogo import montar

st.set_page_config(page_title="Linha de vida horizontal", page_icon="📐", layout="wide",
                   initial_sidebar_state="collapsed")
# O código da interface é estático e versionado. Fichas importadas pelo visitante
# são tratadas localmente no navegador, sem envio ou compartilhamento de estado.
st.html("""<style>
  [data-testid="stMainBlockContainer"] {padding: 3.9rem .55rem 1rem; max-width: 1550px;}
  [data-testid="stMainBlockContainer"] iframe {border:0;}
</style>""")
try:
    tela = montar()
except (OSError, ValueError, TypeError, KeyError) as erro:
    st.error(f"Falha ao preparar o catálogo. Confira os arquivos em src/. {erro}")
    st.stop()
st.iframe(tela, height="content", width="stretch", alt="Cálculo e seleção de linha de vida")
st.download_button("Baixar versão offline em HTML", data=tela.encode("utf-8"),
                   file_name="linha-de-vida-v5.html", mime="text/html", on_click="ignore")
