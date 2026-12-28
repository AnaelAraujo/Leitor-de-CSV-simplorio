# Painel de produtos

Painel local para acompanhar unidades vendidas, venda bruta, lucro e margem por SKU a partir de um arquivo CSV.

## Como usar

1. Abra `index.html` no navegador.
2. Importe o relatório de vendas em CSV.
3. Escolha um SKU no seletor **Produto / SKU** para filtrar o dashboard.
4. Clique em **Guardar este resumo**. Repita para guardar outros SKUs ou novas capturas do mesmo SKU.
5. Clique em **Finalizar e baixar planilha** para baixar `skus_guardados.csv`, com uma linha por captura e as métricas exibidas no dashboard.

As capturas ficam na memória da página enquanto ela estiver aberta. Elas continuam na lista ao importar outro CSV, mas são apagadas ao fechar ou recarregar a página. A planilha exportada pode ser aberta no Excel ou no Google Sheets.

O painel também oferece busca geral, filtros por coluna, ordenação e exportação das linhas filtradas. Identifica automaticamente arquivos delimitados por vírgula, ponto e vírgula, tabulação ou `|` e lê CSVs em UTF-8, Windows-1252 e UTF-16.

O arquivo é processado no navegador e não é enviado a um servidor. Mantenha `index.html`, `styles.css` e `app.js` juntos na mesma pasta.
