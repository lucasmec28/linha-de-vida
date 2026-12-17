import json
import unittest
from pathlib import Path
import runpy
import sys
from unittest.mock import MagicMock, patch

import catalogo


class TestCatalogo(unittest.TestCase):
    def test_montagem(self):
        tela = catalogo.montar()
        self.assertIn("LVHF Loop", tela)
        self.assertTrue(all(m not in tela for m in ["{{CSS}}", "{{JS}}", "{{SELECAO}}", "{{RETENCAO}}", "{{CONFIGURACAO}}", "{{FOLGA}}"]))
        self.assertNotIn("<script>", catalogo.serializar({"id":"</script><script>"}))

    def test_publicacao_com_importacao_anterior(self):
        # Simular a atualização de uma sessão que importou o montador da V4.
        antigo = MagicMock()
        antigo.montar.return_value = "<html>Versão anterior</html>"
        st = MagicMock()
        with patch.dict(sys.modules, {"catalogo": antigo, "streamlit": st}):
            runpy.run_path(str(Path(__file__).with_name("app.py")))
        antigo.montar.assert_not_called()
        st.error.assert_not_called()
        tela = st.iframe.call_args.args[0]
        self.assertEqual(tela, catalogo.montar())
        self.assertIn(catalogo.texto("multivao.js"), tela)
        self.assertIn(catalogo.texto("painel.js"), tela)
        for nome in ("corte.js", "projeto.js", "projeto-ui.js", "configuracao.html", "folga.html", "retencao.js", "retencao-ui.js", "retencao.html"):
            self.assertIn(catalogo.texto(nome), tela)
        self.assertEqual(st.download_button.call_args.kwargs["file_name"], "linha-de-vida-v8.html")
        self.assertEqual(st.download_button.call_args.kwargs["data"], tela.encode("utf-8"))

    def test_referencias(self):
        fichas = json.loads(catalogo.texto("catalogo-br.json")) + json.loads(catalogo.texto("montagens.json"))
        catalogo.validar_fichas(fichas)
        self.assertEqual(len(fichas),31)
        with self.assertRaises(ValueError):
            catalogo.validar_fichas(fichas+[fichas[0]])
        for f in fichas:
            if f.get("triagem",{}).get("classe")=="icamento":
                self.assertNotIn("rupturaMinima_kN", f["triagem"])

    def test_dados_manuais_zlq(self):
        fichas = json.loads(catalogo.texto("catalogo-br.json"))
        dados = {f["id"]: f.get("queda") for f in fichas}
        self.assertEqual(dados["ultra-usl005600108"], dict(length=1.08, zlq=4.13, minKg=60, maxKg=100))
        self.assertEqual(dados["ultra-usl0056ex150"], dict(length=1.50, zlq=4.77, minKg=60, maxKg=100))
        self.assertIsNone(dados["dp-abs55c"])

    def test_particulares(self):
        base = dict(tipo="admissivel", valor=20, unidade="kN", modelo="Teste", documento="Simulação",fsIncluso=2)
        def testar(**dados):
            catalogo.validar_terminais({"formato":"terminacoes-1","fichas":[{**base,**dados}]})
        testar()
        for dados in (dict(unidade="kg"),dict(valor=0),dict(tipo="invalido"),dict(fsIncluso=-1),
                      dict(valor=float("inf")),dict(compativel=True),dict(documento="")):
            with self.assertRaises(ValueError):
                testar(**dados)

if __name__=="__main__":
    unittest.main()
