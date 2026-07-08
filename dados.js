// dados.js — planilha inicial, chaves de storage, dinheiro/data, carregar/
// salvar, migração v2->v3, stats e estado global compartilhado

  // ─── DADOS INICIAIS DA PLANILHA ───────────────────────────────────────────
  const PRODUTOS_PLANILHA = [{"codigo":"001","nome":"CAFÉ CABOCLO TRADICIONAL","valor":30.0,"estoque":0},{"codigo":"002","nome":"AÇUCAR ALTO ALEGRE 1KG","valor":4.5,"estoque":0},{"codigo":"003","nome":"ARROZ 1KG","valor":4.0,"estoque":0},{"codigo":"004","nome":"MACARRÃO ISABELA 400G","valor":2.79,"estoque":0},{"codigo":"005","nome":"FEIJÃO PRETO URBANO 1KG","valor":6.0,"estoque":0},{"codigo":"006","nome":"FARINHA DE TRIGO ORQUIDEA 1KG","valor":5.5,"estoque":0},{"codigo":"007","nome":"LEITE TIROL 1L","valor":4.9,"estoque":0},{"codigo":"008","nome":"OLEO COAMO 900ML","valor":7.0,"estoque":0},{"codigo":"009","nome":"FILTRO DE CAFÉ 103 MELITTA","valor":6.0,"estoque":0},{"codigo":"010","nome":"BETERRABA JUREIA 300G","valor":8.0,"estoque":0},{"codigo":"011","nome":"PEPINO JUREIA 300G","valor":8.0,"estoque":0},{"codigo":"012","nome":"BATATA PLAHA KI FRITAS 240G","valor":15.99,"estoque":0},{"codigo":"013","nome":"VINAGRE","valor":3.0,"estoque":0},{"codigo":"014","nome":"SAL MARFIM FINO","valor":2.5,"estoque":0},{"codigo":"015","nome":"SAL MARFIM GROSSO","valor":3.0,"estoque":0},{"codigo":"016","nome":"OVOS C/20","valor":16.0,"estoque":0},{"codigo":"017","nome":"PÃO BAUUCCO 350G","valor":5.0,"estoque":0},{"codigo":"018","nome":"FARORA JUREIA 250G","valor":6.0,"estoque":0},{"codigo":"019","nome":"ABACAXI UNI","valor":6.0,"estoque":0},{"codigo":"020","nome":"LIMÃO KG","valor":4.0,"estoque":0},{"codigo":"021","nome":"BATATA LAVADA KG","valor":0.0,"estoque":0},{"codigo":"022","nome":"TOMATE KG","valor":12.5,"estoque":0},{"codigo":"023","nome":"CEBOLA KG","valor":0.0,"estoque":0},{"codigo":"024","nome":"VINHO VO LUIZ SUAVE 750ML","valor":15.0,"estoque":0},{"codigo":"025","nome":"CACHAÇA 51","valor":13.0,"estoque":0},{"codigo":"026","nome":"VELHO BARREIRO","valor":19.0,"estoque":0},{"codigo":"027","nome":"RAJSKA","valor":21.0,"estoque":0},{"codigo":"028","nome":"ALCOOL","valor":13.0,"estoque":0},{"codigo":"029","nome":"ISQUEIRO MINI","valor":4.5,"estoque":0},{"codigo":"030","nome":"FOSFORO","valor":5.0,"estoque":0},{"codigo":"031","nome":"COPO BOMPACK 300ML C100","valor":14.0,"estoque":0},{"codigo":"032","nome":"PRATO BOMPACK 26CM C/10UN","valor":8.5,"estoque":0},{"codigo":"033","nome":"PAPEL ALUMINIO BOM PACK  45X4 PREMIUM","valor":12.0,"estoque":0},{"codigo":"034","nome":"PALITO GINA 200UN ROLICO","valor":2.5,"estoque":0},{"codigo":"035","nome":"ESPETO DE BAMBU 25CM C 50 GINA","valor":6.0,"estoque":0},{"codigo":"036","nome":"SACO DE LIXO BOMPACK 100LT FORTE ROLL AZUL","valor":25.0,"estoque":0},{"codigo":"037","nome":"PAPEL HIG FOFINHO 30MT 12UN NEUTRO","valor":17.0,"estoque":0},{"codigo":"038","nome":"PAPEL TOALHA SORELLA 2UN 55FL","valor":5.0,"estoque":0},{"codigo":"039","nome":"SAB FRANCIS 85G","valor":3.0,"estoque":0},{"codigo":"040","nome":"DES REXONA AERO 150ML","valor":18.0,"estoque":0},{"codigo":"041","nome":"DES REXONA AERO 150ML MASCULINO","valor":18.0,"estoque":0},{"codigo":"042","nome":"CREME DENAL 70G ORAL B","valor":4.0,"estoque":0},{"codigo":"043","nome":"ABS SEMPRE LIVRE C/ABAS 8UN NOTURNO","valor":12.0,"estoque":0},{"codigo":"044","nome":"SH SEDA","valor":14.0,"estoque":0},{"codigo":"045","nome":"TOALHA UMED NATURAL BABY L100P80","valor":9.0,"estoque":0},{"codigo":"046","nome":"DETERGENTE 500ML","valor":3.0,"estoque":0},{"codigo":"047","nome":"AGUA SANIT GIRANDO SOL 1LT","valor":5.0,"estoque":0},{"codigo":"048","nome":"DESINF GIRANDO SOL 500ML","valor":4.0,"estoque":0},{"codigo":"049","nome":"LAMPADA - 9W","valor":5.0,"estoque":0},{"codigo":"050","nome":"LAMPADA LED FOXLUX 15W 6500K","valor":8.0,"estoque":0},{"codigo":"051","nome":"BISCOITO BAUDUCCO - 108G","valor":1.8,"estoque":0},{"codigo":"052","nome":"CREME DE LEITE","valor":3.0,"estoque":0},{"codigo":"053","nome":"LEITE CONDENSADO","valor":6.0,"estoque":0},{"codigo":"054","nome":"AGUA MINERAL 5LITROS","valor":8.0,"estoque":0},{"codigo":"055","nome":"AGUA MINERAL 1,5L C/ GAS","valor":4.0,"estoque":0},{"codigo":"056","nome":"AGUA MINERAL 1,5L S/ GAS","valor":3.5,"estoque":0},{"codigo":"057","nome":"AGUA S/ GAS 500ML","valor":1.3,"estoque":0},{"codigo":"058","nome":"AGUA MINERAL C/ GAS 500ML","valor":1.6,"estoque":0},{"codigo":"059","nome":"BRAHMA ZERO 350ML LATA","valor":5.5,"estoque":0},{"codigo":"060","nome":"BRAHMA  350ML LATA","valor":3.69,"estoque":0},{"codigo":"061","nome":"HEINECKEN LATA","valor":5.69,"estoque":0},{"codigo":"062","nome":"GUARANA LATA","valor":3.69,"estoque":0},{"codigo":"063","nome":"COCA COLA LATA","valor":3.69,"estoque":0},{"codigo":"064","nome":"COCA COLA ZERO LATA","valor":3.69,"estoque":0},{"codigo":"065","nome":"AGUA TONICA LATA","valor":4.99,"estoque":0},{"codigo":"066","nome":"REDBULL LATA","valor":9.5,"estoque":0},{"codigo":"067","nome":"CARVÃO 3KG","valor":15.0,"estoque":0},{"codigo":"068","nome":"SMIRNOFF GARRAFA","valor":45.0,"estoque":0},{"codigo":"069","nome":"ABSOLUT","valor":99.0,"estoque":0},{"codigo":"070","nome":"PASSAPORT","valor":60.0,"estoque":0},{"codigo":"071","nome":"REDLABEL","valor":99.0,"estoque":0},{"codigo":"072","nome":"JACK DANIELS","valor":190.0,"estoque":0},{"codigo":"073","nome":"CAMPARI","valor":75.0,"estoque":0},{"codigo":"074","nome":"PALITO DENTAL DE BAMBU - C/ 100 UNDS","valor":0.95,"estoque":0},{"codigo":"075","nome":"FILME PVC 28 X 30 MTS - BOMPACK","valor":5.85,"estoque":0},{"codigo":"076","nome":"PAPEL ALUMÍNIO BOMPACK RL C/ 45 CM X 7,5 MT","valor":7.16,"estoque":0},{"codigo":"077","nome":"ESPONJA MULTIUSO C/ 4 UNDS - ALKLIN","valor":3.29,"estoque":0},{"codigo":"078","nome":"GARFO FORTE CRISTAL - C/ 50 UNDS - STRAWPLAST","valor":13.8,"estoque":0},{"codigo":"079","nome":"FACA FORTE CRISTAL - C/ 50 UNDS - STRAWPLAST","valor":13.8,"estoque":0},{"codigo":"080","nome":"PAPEL TOALHA DE COZINHA ECONOMICA C/ 2 ROLOS - SORELLA","valor":4.47,"estoque":0},{"codigo":"081","nome":"PAPEL CELOFANE POLIESTER (ROLO) - 70 X 50 MTS - BOMPACK","valor":57.45,"estoque":0},{"codigo":"082","nome":"SACO LAVADO XADREZ - 40X60 - AGP","valor":4.8,"estoque":0},{"codigo":"083","nome":"SABAO BARRA GLICERINA GIRANDO SOL - 200 G","valor":3.23,"estoque":0},{"codigo":"084","nome":"PANO MULTIUSO PERFLEX - 1 ROLO C/50UN 30X50CM","valor":15.69,"estoque":0},{"codigo":"085","nome":"SACO LIXO PRETO 100LT ( 75X105X0,12 )","valor":13.88,"estoque":0},{"codigo":"086","nome":"SACO LIXO PRETO 60LT ( 63X80X0,10 )","valor":13.88,"estoque":0},{"codigo":"087","nome":"PAPEL HIG. FOFINHO PCT C/4 ROLOS X 60M F.SIMPLES","valor":6.87,"estoque":0},{"codigo":"088","nome":"FOSFORO PINHEIRO","valor":0.44,"estoque":0},{"codigo":"089","nome":"DETERGENTE PARA LOUÇA SUPREMA - 500 ML - FRUTAS","valor":2.19,"estoque":0},{"codigo":"090","nome":"ESPONJA DE LÃ DE AÇO - BOM BRIL","valor":2.91,"estoque":0},{"codigo":"091","nome":"LAMPADA LED BULBO LUZ BRANCA 12 W - BELPRO","valor":7.17,"estoque":0},{"codigo":"092","nome":"BANDEJA PAPELAO LAMINADO N05","valor":2.31,"estoque":0},{"codigo":"093","nome":"ESPONJA ALKIN MULTIUSO","valor":0.9,"estoque":0},{"codigo":"094","nome":"PANO P/ PIA XADREZ 27X40 - AGP","valor":2.43,"estoque":0},{"codigo":"095","nome":"ISQUEIRO BIC - UNIDADE","valor":5.52,"estoque":0},{"codigo":"096","nome":"POTE RETANGULAR 1000ML C/TAMPA - UN  - PRAFESTA","valor":2.73,"estoque":0},{"codigo":"097","nome":"VINAGRE - 900ML","valor":2.84,"estoque":0},{"codigo":"098","nome":"ABRAÇADEIRA NYLON 4,8 X 200 - BRANCO/PRETO - PCT C/","valor":13.31,"estoque":0},{"codigo":"099","nome":"GUARDANAPO 29,5 X 29,5 CM - PCT C/ 50UNDS - VIPP","valor":2.48,"estoque":0},{"codigo":"100","nome":"PANO DE COPA AGP PANOS","valor":3.32,"estoque":0},{"codigo":"101","nome":"ALCOOL 92,8 LIQUIDO ETILICO 92,8 INPM 1LT - VALE VERDE","valor":8.66,"estoque":0},{"codigo":"102","nome":"FITA ADESIVA P/ DEMARCAÇÃO 70MM X 160 MTS - EUROCELL","valor":25.74,"estoque":0},{"codigo":"103","nome":"FITA SILVER TAPE 50MM X 5MTS - EUROCELL","valor":6.27,"estoque":0},{"codigo":"104","nome":"COLHER AVULSA","valor":2.51,"estoque":0},{"codigo":"105","nome":"FACA AVULSA","valor":2.51,"estoque":0},{"codigo":"106","nome":"GARFO AVULSO","valor":2.51,"estoque":0},{"codigo":"107","nome":"PRATO QUADRADO CRISTAL 21 CM - STRAWPLAST - PCTE C/10","valor":15.5,"estoque":0},{"codigo":"108","nome":"PRATO DESCARTÁVEL BRANCO (PR-26) - C/ 10 UNDS","valor":6.48,"estoque":0},{"codigo":"109","nome":"SAPONACEO CREMOSO 300ML - GIRANDO SOL - ORIGINAL","valor":5.64,"estoque":0},{"codigo":"110","nome":"PRATO LAMINADO ESPECIAL P/ FEIJOADA","valor":0.96,"estoque":0},{"codigo":"111","nome":"BALDE 15 LITROS - ARQPLAST","valor":13.95,"estoque":0},{"codigo":"112","nome":"ESCOVA DE ROUPA COM ALÇA -  BOMPACK","valor":13.19,"estoque":0},{"codigo":"113","nome":"ABRAÇADEIRA NYLON 3,6 X 280 MM BRANCA/ PRETA C/100","valor":15.45,"estoque":0},{"codigo":"114","nome":"ABRAÇADEIRA NYLON 3,6 X 150 MM BRANCA/ PRETA C/100","valor":8.55,"estoque":0},{"codigo":"115","nome":"LAMPADA LED  30W 6500K - KIAN","valor":15.21,"estoque":0},{"codigo":"116","nome":"BOBINA PICOTADA 35 X 50 - 8 KG - C/ 100 PÇS - AJM","valor":10.74,"estoque":0},{"codigo":"117","nome":"LAMPADA LED  50W 6500K AVANT BULBO","valor":25.25,"estoque":0},{"codigo":"118","nome":"KIT BARALHO 239  - 108 CARTAS","valor":4.8,"estoque":0},{"codigo":"119","nome":"SABAO BARRA COCO GIRANDO SOL - 180 G","valor":2.16,"estoque":0},{"codigo":"120","nome":"ESC. DENTAL BIANCO COLORCARE EXTRA MACIA 3X1","valor":17.4,"estoque":0},{"codigo":"121","nome":"FIO DENTAL BIANCO DELICARE 100M","valor":9.59,"estoque":0},{"codigo":"122","nome":"ADAPTADOR ROSCA EXTERNA 1/2","valor":0.7,"estoque":0},{"codigo":"123","nome":"ADAPTADOR INTERNO ROSCA EXTERNA AZUL 3/4","valor":0.86,"estoque":0},{"codigo":"124","nome":"ADAPTADOR INTERNO ROSCA EXTERNA AZUL 1POL","valor":1.44,"estoque":0},{"codigo":"125","nome":"UNIÃO INTERNA AZUL 3/8","valor":0.41,"estoque":0},{"codigo":"126","nome":"UNIÃO INTERNA AZUL 1/2","valor":0.57,"estoque":0},{"codigo":"127","nome":"UNIÃO INTERNA 3/4","valor":0.74,"estoque":0},{"codigo":"128","nome":"UNIÃO INTERNA 1 POLEGADA","valor":1.53,"estoque":0},{"codigo":"129","nome":"TE INTERNO TRIPLO AZUL 1/2","valor":1.13,"estoque":0},{"codigo":"130","nome":"TE INTERNO TRIPLO AZUL 3/4","valor":2.23,"estoque":0},{"codigo":"131","nome":"TE TRIPLO 1POLEGADA","valor":2.23,"estoque":0},{"codigo":"132","nome":"ABRAÇADEIRA INOX 3/4","valor":1.14,"estoque":0},{"codigo":"133","nome":"ABRAÇADEIRA INOX 5/8","valor":1.14,"estoque":0},{"codigo":"134","nome":"LONA POLIETILENO AZUL 5*5 METROS","valor":145.26,"estoque":0},{"codigo":"135","nome":"KIT MANGUEIRA JARDIM 10METROS","valor":31.29,"estoque":0},{"codigo":"136","nome":"ALICATE DE CORTE LATERAL 6 FERTAK","valor":19.61,"estoque":0},{"codigo":"137","nome":"ALICATE UNIVERSAL \"8\"","valor":31.21,"estoque":0},{"codigo":"138","nome":"CHAVE DE FENDA 1/4","valor":7.08,"estoque":0},{"codigo":"139","nome":"CHAVE PHILIPS 1/4","valor":7.46,"estoque":0},{"codigo":"140","nome":"TORNEIRA PVC JARDIM 3/4 C/ BICO","valor":2.52,"estoque":0},{"codigo":"141","nome":"TORNEIRA PVC JARDIM 1/2 C/ BICO","valor":1.87,"estoque":0},{"codigo":"142","nome":"ENGATE RAPIDO PARA MANGUEIRA FEMEA","valor":6.11,"estoque":0},{"codigo":"143","nome":"ENGATE RAPIDO PARA MANGUEIRA MACHO","valor":3.56,"estoque":0},{"codigo":"144","nome":"EMENDA PARA MANGUEIRA","valor":3.72,"estoque":0},{"codigo":"145","nome":"FITA ISOLANTE 5METROS","valor":1.94,"estoque":0},{"codigo":"146","nome":"PENDENTE PLASTICO S/ LAMPADA  5METROS","valor":28.8,"estoque":0},{"codigo":"147","nome":"LONA POLIETILENO AZUL 3*3 METROS","valor":47.21,"estoque":0},{"codigo":"148","nome":"LANTERNA DE LED 9CM","valor":9.95,"estoque":0},{"codigo":"149","nome":"FILTRO DE LINHA  5 TOMADAS","valor":34.67,"estoque":0},{"codigo":"150","nome":"EXTENSÃO 3 TOMADAS 3 METROS","valor":20.86,"estoque":0},{"codigo":"151","nome":"EXTENSÃO 3 TOMADAS 5 METROS","valor":28.87,"estoque":0},{"codigo":"152","nome":"EXTENSÃO 3 TOMADAS 10 METROS","valor":49.12,"estoque":0},{"codigo":"153","nome":"PINO MACHO 2 POLOS 10 AMPERES","valor":4.28,"estoque":0},{"codigo":"154","nome":"PINO MACHO 2 POLOS 20 AMPERES","valor":4.64,"estoque":0},{"codigo":"155","nome":"PLUG FEMEA 10 AMPERES","valor":4.22,"estoque":0},{"codigo":"156","nome":"TOMADA FEMEA 20 AMPERES","valor":6.38,"estoque":0},{"codigo":"157","nome":"BENJAMIN 2 PINOS","valor":6.1,"estoque":0},{"codigo":"158","nome":"BENJAMIN 3 PINOS","valor":7.85,"estoque":0},{"codigo":"159","nome":"PINO ADAPTADOR 10/20 AMPERES","valor":6.0,"estoque":0},{"codigo":"160","nome":"BOCAL LAMPADA C/ PINO","valor":3.31,"estoque":0},{"codigo":"161","nome":"BOCAL P/ LAMPADA C/ CHAVE","valor":6.57,"estoque":0},{"codigo":"162","nome":"BOCAL P/ LAMBADA BAQUELITE","valor":2.4,"estoque":0},{"codigo":"163","nome":"LED BULBO 12W TASHIBRA","valor":5.69,"estoque":0},{"codigo":"164","nome":"CABO PP FLEXIVEL 2,5MM","valor":8.68,"estoque":0},{"codigo":"165","nome":"CABO PP FLEXIVEL 1,5MM","valor":5.33,"estoque":0},{"codigo":"166","nome":"CAPA DE CHUVA DESCARTÁVEL","valor":4.94,"estoque":0}];

  // ─── CHAVES DE ARMAZENAMENTO ───────────────────────────────────────────────
  // Os produtos continuam na chave v2 (só ganharam o campo opcional "estoqueMinimo").
  // As vendas mudaram de formato (v2 = uma linha por item; v3 = uma transação por
  // venda, com itens e pagamentos) e por isso ganharam uma chave nova.
  // IMPORTANTE: a chave antiga de vendas NUNCA é apagada — fica como cópia de segurança.
  const STORAGE_KEY_PRODUTOS  = 'mmercado_produtos_v2';
  const STORAGE_KEY_VENDAS_V2 = 'mmercado_vendas_v2';   // formato antigo (por item)
  const STORAGE_KEY_VENDAS    = 'mmercado_vendas_v3';   // formato novo (por transação)
  const STORAGE_KEY_BACKUP    = 'mmercado_ultimo_backup';
  const FORMAS_PAGAMENTO = ['PIX', 'Dinheiro', 'Cartão Débito', 'Cartão Crédito'];
  const PAG_ICONES = { 'PIX': '📱', 'Dinheiro': '💵', 'Cartão Débito': '💳', 'Cartão Crédito': '💳' };

  // ─── DINHEIRO EM CENTAVOS ──────────────────────────────────────────────────
  // Todo cálculo de dinheiro é feito em CENTAVOS INTEIROS, porque números com
  // vírgula no computador têm erros minúsculos de arredondamento (0.1 + 0.2
  // não dá exatamente 0.3). Somando centavos inteiros, a conta sempre fecha.
  function paraCentavos(v) {
    if (v === null || v === undefined || v === '') return 0;
    if (typeof v === 'string') {
      v = v.trim();
      // Formato brasileiro "1.234,56": remove o ponto de milhar, troca vírgula por ponto
      if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.');
      const n = parseFloat(v);
      return isNaN(n) ? 0 : Math.round(n * 100);
    }
    return isNaN(v) ? 0 : Math.round(v * 100);
  }
  function deCentavos(c) { return c / 100; }

  // ─── FORMATAÇÃO ────────────────────────────────────────────────────────────
  function fmt(v) { return parseFloat(v).toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2}); }
  function fmtCent(cent) { return fmt(cent / 100); }
  // Valor para dentro de um campo de digitação (usa vírgula, sem separador de milhar)
  function fmtValorInput(cent) { return (cent / 100).toFixed(2).replace('.', ','); }

  // ─── DATA/HORA LOCAL ───────────────────────────────────────────────────────
  // Nunca usar toISOString() para pegar a data: ele usa o fuso de Londres (UTC)
  // e, à noite, jogaria a venda para o dia seguinte. Aqui é sempre horário local.
  function dataLocalISO(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function horaLocal(d) {
    d = d || new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function gerarIdVenda() { return 'V-' + Date.now() + '-' + Math.floor(Math.random() * 10000); }

  // ─── CARREGAMENTO DE PRODUTOS ──────────────────────────────────────────────
  function carregarProdutos() {
    const saved = localStorage.getItem(STORAGE_KEY_PRODUTOS);
    const dados = saved ? JSON.parse(saved) : PRODUTOS_PLANILHA;
    // Garante os tipos certos e o campo novo "estoqueMinimo" (produtos antigos não o têm)
    const normalizados = dados.map(p => ({
      codigo: String(p.codigo),
      nome: p.nome,
      valor: parseFloat(p.valor) || 0,
      estoque: parseInt(p.estoque) || 0,
      estoqueMinimo: parseInt(p.estoqueMinimo) || 0
    }));
    if (!saved) salvarProdutos(normalizados);
    return normalizados;
  }

  function salvarProdutos(arr) { localStorage.setItem(STORAGE_KEY_PRODUTOS, JSON.stringify(arr)); }
  function salvarVendas(arr)   { localStorage.setItem(STORAGE_KEY_VENDAS, JSON.stringify(arr)); }

  // ─── CARREGAMENTO + MIGRAÇÃO DO HISTÓRICO DE VENDAS (v2 → v3) ─────────────
  // O formato antigo gravava UMA LINHA POR ITEM vendido, repetindo em cada linha
  // a forma de pagamento e o total geral da compra ("vendaTotal"). O formato novo
  // grava UMA TRANSAÇÃO POR VENDA. A migração agrupa linhas antigas consecutivas
  // com a mesma data + pagamento + vendaTotal até a soma dos itens alcançar o
  // total da compra original. Se qualquer verificação falhar, cada linha antiga
  // vira uma transação de um item — nada se perde em nenhum cenário.
  function carregarVendas() {
    // 1) Já existe histórico no formato novo? Usa direto.
    const novo = localStorage.getItem(STORAGE_KEY_VENDAS);
    if (novo !== null) {
      try { return JSON.parse(novo) || []; }
      catch (e) { toast('⚠️ Histórico de vendas ilegível — começando vazio.'); return []; }
    }
    // 2) Não existe v3 ainda: procura o formato antigo para migrar.
    const antigoRaw = localStorage.getItem(STORAGE_KEY_VENDAS_V2);
    if (!antigoRaw) return [];
    try {
      const antigas = JSON.parse(antigoRaw);
      if (!Array.isArray(antigas) || !antigas.length) return [];

      // Converte uma linha antiga em um item do formato novo
      const itemAntigo = v => {
        const qtd = parseInt(v.quantidade) || 1;
        const subtotalCent = paraCentavos(v.total);
        return {
          codigo: v.codigo || '',
          nome: v.produto || '?',
          quantidade: qtd,
          valorUnit: deCentavos(Math.round(subtotalCent / qtd)),
          subtotal: deCentavos(subtotalCent)
        };
      };

      const transacoes = [];
      let grupo = null;

      const fecharGrupo = () => {
        if (!grupo) return;
        transacoes.push({
          id: gerarIdVenda(),
          data: grupo.base.data || '',
          hora: '',
          itens: grupo.itens,
          pagamentos: [{ forma: grupo.base.pagamento || 'PIX', valor: deCentavos(grupo.somaCent) }],
          total: deCentavos(grupo.somaCent)
        });
        grupo = null;
      };

      antigas.forEach(v => {
        const chave = (v.data || '') + '|' + (v.pagamento || '') + '|' + (v.vendaTotal || '');
        const alvoCent = v.vendaTotal ? paraCentavos(v.vendaTotal) : 0;
        // Linha de outra venda (ou sem total geral): fecha o grupo anterior
        if (grupo && (grupo.chave !== chave || !alvoCent)) fecharGrupo();
        if (!grupo) grupo = { chave, alvoCent, somaCent: 0, itens: [], base: v };
        grupo.itens.push(itemAntigo(v));
        grupo.somaCent += paraCentavos(v.total);
        // Alcançou o total da compra original (ou não há como saber): fecha a transação
        if (!grupo.alvoCent || grupo.somaCent >= grupo.alvoCent) fecharGrupo();
      });
      fecharGrupo();

      // Verificação de integridade: nº de itens e soma total precisam bater
      const itensDepois = transacoes.reduce((s, t) => s + t.itens.length, 0);
      const somaAntes   = antigas.reduce((s, v) => s + paraCentavos(v.total), 0);
      const somaDepois  = transacoes.reduce((s, t) => s + paraCentavos(t.total), 0);

      let resultado = transacoes;
      if (itensDepois !== antigas.length || somaAntes !== somaDepois) {
        // Plano B infalível: cada linha antiga vira uma transação de um item
        resultado = antigas.map(v => {
          const it = itemAntigo(v);
          return {
            id: gerarIdVenda(), data: v.data || '', hora: '',
            itens: [it],
            pagamentos: [{ forma: v.pagamento || 'PIX', valor: it.subtotal }],
            total: it.subtotal
          };
        });
      }

      salvarVendas(resultado); // grava a v3; a chave v2 permanece intacta como backup
      toast('✅ Histórico antigo migrado para o novo formato: ' + resultado.length + ' venda(s).');
      return resultado;
    } catch (e) {
      toast('⚠️ Não foi possível migrar o histórico antigo — os dados originais foram preservados.');
      return [];
    }
  }

  let toastTimer = null; // precisa existir ANTES de carregarVendas(), que usa toast()

  let produtos = carregarProdutos();
  let vendas   = carregarVendas();

  let editProdutoIdx = null;
  let excluirProdutoIdx = null;
  let reporProdutoIdx = null;
  let editVendaId = null;
  let excluirVendaId = null;
  let edicaoVenda = null;      // cópia de trabalho da venda aberta no modal de edição
  let backupPendente = null;   // backup lido do arquivo, aguardando confirmação
  let produtoVendaSelecionado = null;

  // ─── STATS ─────────────────────────────────────────────────────────────────
  // Chamada só quando os DADOS mudam (venda, cadastro, exclusão...) — não a cada
  // tecla digitada na busca, para não pesar em computadores lentos.
  function atualizarStats() {
    document.getElementById('stat-produtos').textContent = produtos.length;
    document.getElementById('stat-vendas').textContent = vendas.length;
    const fatCent = vendas.reduce((s, v) => s + paraCentavos(v.total), 0);
    document.getElementById('stat-fat').textContent = 'R$ ' + fmtCent(fatCent);
    // Conta produtos zerados OU abaixo do estoque mínimo configurado
    const repor = produtos.filter(p => parseInt(p.estoque) <= (parseInt(p.estoqueMinimo) || 0)).length;
    document.getElementById('stat-sem').textContent = repor;
  }

