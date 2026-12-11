# Webmapa IFSC Florianópolis

Prévia do mapa do Câmpus Florianópolis do IFSC, feita com HTML, CSS,
JavaScript e Leaflet. O SRC de trabalho do projeto é
**SIRGAS 2000 / UTM zona 22S (EPSG:31982)**, com coordenadas em metros.
O mapa web usa EPSG:3857 para exibir as tiles padrão do OpenStreetMap.

## Abrir a prévia

Para servir somente os arquivos preparados para a prévia, execute na raiz do
projeto:

```powershell
py -m http.server 8002 --bind 127.0.0.1 --directory .preview-web
```

Depois, abra <http://127.0.0.1:8002/> no navegador. A página carrega o
Leaflet 1.9.4 e as tiles do OpenStreetMap por HTTPS, então é necessária uma
conexão com a internet.

Para atualizar a cópia da prévia após alterar a página ou os dados, execute
este único comando PowerShell na raiz do projeto:

```powershell
$preview = ".preview-web"; New-Item -ItemType Directory -Force -Path "$preview\LogoIFSC","$preview\dados\vetores" | Out-Null; Copy-Item index.html,style.css,map.js $preview -Force; Copy-Item LogoIFSC\IFSC_horizontal_335x90.svg "$preview\LogoIFSC" -Force; Copy-Item dados\ortofoto-ifsc-3857.png "$preview\dados" -Force; Copy-Item dados\vetores\ifsc_area.geojson,dados\vetores\quadra_ifsc.geojson,dados\vetores\ifsc_blocos.geojson "$preview\dados\vetores" -Force; if (-not (Test-Path "$preview\dados\ortofoto-tiles")) { New-Item -ItemType Junction -Path "$preview\dados\ortofoto-tiles" -Target (Resolve-Path "dados\ortofoto-tiles").Path | Out-Null }
```

## Dados cartográficos

A base visível é a camada padrão de tiles do OpenStreetMap
(`https://tile.openstreetmap.org/{z}/{x}/{y}.png`), com atribuição e link para
os colaboradores. O GeoJSON de ruas `dados/base-osm.geojson` permanece no
projeto para reaproveitamento. Foi gerado do recorte
`bbox=-48.554,-27.603,-48.530,-27.585` e guarda coordenadas em
longitude/latitude.

## Ortofoto

O GeoTIFF `Ortofoto/RPA IFSC 2019/MOSAICO_georef.tif` foi lido pelo GDAL 3.12.1
do QGIS. Ele está em **EPSG:31982**, mede 16.080 × 16.973 pixels e tem extensão
UTM de 742383.454–742849.291 m E e 6945145.468–6945637.175 m N.

A cópia web `dados/ortofoto-ifsc-3857.png` foi reprojetada para EPSG:3857,
reduzida para 2.370 × 2.500 pixels e salva em PNG RGBA. O GDAL não reportou
NoData ou máscara na fonte RGB; `-dstalpha` mantém transparentes eventuais
áreas sem cobertura criadas pela reprojeção. O PNG tem 10.632.322 bytes; os
arquivos `.wld` e `.aux.xml` acompanham a cópia como metadados geográficos.

Os limites WGS84 obtidos do raster final e usados no `L.imageOverlay` são:
longitude -48.5444433 a -48.5396285 e latitude -27.5959721 a -27.5914537.
O fundo OSM permanece em EPSG:3857. O SRC de trabalho continua sendo
EPSG:31982.

### Tiles de alta resolução

O GeoTIFF fonte mede 16.080 × 16.973 pixels, com pixel de 0,02897 m. Em
Florianópolis, o pixel terrestre de EPSG:3857 no zoom 22 mede cerca de
0,03308 m; portanto, o raster tem resolução suficiente para esse nível sem
ampliação significativa. A cópia web de 2.370 × 2.500 pixels tem cerca de
0,20 m por pixel, então os tiles preservam aproximadamente sete vezes mais
detalhe que a imagem leve.

O GDAL 3.12.1 converteu sem perdas os tiles XYZ PNG para
`dados/ortofoto-tiles/{z}/{x}/{y}.webp`, mantendo os níveis 17–22 e as dimensões
de 256 × 256 pixels. São 4.660 WebPs, totalizando 238.010.630 bytes
(226,98 MiB), redução de 39,89% frente aos PNGs (395.932.207 bytes; 377,59
MiB). A transparência foi preservada exatamente nas 625 tiles que a possuem;
as cores e dimensões também foram verificadas. A fonte não tem NoData nem
máscara interna.

O mapa mantém a imagem leve até o zoom 17 e passa aos tiles nativos a partir do
zoom 18. A ortofoto usa detalhe nativo até o zoom 22 e amplia esses tiles até
24; os níveis 23 e 24 não acrescentam detalhe à fonte. O OSM usa tiles nativos
até 19 e pode ser ampliado até 24. O enquadramento inicial continua no zoom 17.
Os PNGs de origem ficam ignorados pelo Git; a página usa os WebPs da mesma
árvore XYZ.

Os originais `MOSAICO.ecw`, `MOSAICO.eww` e `MOSAICO_georef.tif` são mantidos
sem alteração e ignorados pelo Git.

## Vetores do câmpus

As camadas em `Vetores/web_mapa` estão em **SIRGAS 2000 / UTM zona 22S
(EPSG:31982)**. O GDAL 3.12.1 do QGIS confirmou o SRC de `ifsc_area.shp`,
`quadra_ifsc.shp`, `ifsc_blocos.gpkg` e `ifsc_blocos.shp`. Todas foram
exportadas para GeoJSON RFC 7946 em longitude/latitude, com os atributos
preservados.

`ifsc_area.geojson` contém 1 feição e `quadra_ifsc.geojson` contém 4. A camada
`ifsc_blocos.gpkg` contém 26 feições; a versão Shapefile contém 2 feições
distintas (`Lab 2` e `Lab 3`), sem geometria equivalente no GeoPackage. Ambas
as versões foram reunidas em `ifsc_blocos.geojson`, com 28 feições. Os
GeoJSONs separados usados para comparar as versões ficam apenas no ambiente
local; a página usa a camada consolidada. Os originais vetoriais e o projeto
QGIS foram preservados.

Na prévia, a área geral é exibida por contorno e a quadra e os blocos usam
preenchimentos translúcidos sobre a ortofoto. O controle de camadas permite
alternar cada conjunto vetorial.

## Publicação e colaboração

O GitHub Pages publica o conteúdo da raiz da branch `main` em
<https://leticianery193.github.io/WEBMAPSIFSC/>. Para colaborar, o responsável
pelo repositório pode convidar pessoas em **Settings → Collaborators → Add
people**. Colaboradores devem propor alterações em uma branch e abrir um pull
request para `main`; quando a alteração entrar nessa branch, o Pages atualizará
o site.
