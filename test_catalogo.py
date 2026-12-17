import json
import unittest

import catalogo


class TestCatalogo(unittest.TestCase):
    def test_montagem(self):
        tela = catalogo.montar()
        self.assertIn("LVHF Loop", tela)
        self.assertTrue(all(m not in tela for m in ["{{CSS}}", "{{JS}}", "{{SELECAO}}"]))
        self.assertNotIn("<script>", catalogo.serializar({"id":"</script><script>"}))

    def test_referencias(self):
        fichas = json.loads(catalogo.texto("catalogo-br.json")) + json.loads(catalogo.texto("montagens.json"))
        catalogo.validar_fichas(fichas)
        self.assertEqual(len(fichas),31)
        with self.assertRaises(ValueError):
            catalogo.validar_fichas(fichas+[fichas[0]])
        for f in fichas:
            if f.get("triagem",{}).get("classe")=="icamento":
                self.assertNotIn("rupturaMinima_kN", f["triagem"])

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
