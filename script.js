const form = document.getElementById('form');
const input = document.getElementById('cnpj');
const btn = document.getElementById('btn');
const statusEl = document.getElementById('status');
const result = document.getElementById('result');

function setStatus(msg, type) {
  statusEl.textContent = msg || '';
  statusEl.className = 'status' + (type ? ' ' + type : '');
}

// Máscara visual enquanto digita (00.000.000/0001-00)
input.addEventListener('input', () => {
  let v = input.value.replace(/\D/g, '').slice(0, 14);
  v = v.replace(/^(\d{2})(\d)/, '$1.$2');
  v = v.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
  v = v.replace(/\.(\d{3})(\d)/, '.$1/$2');
  v = v.replace(/(\d{4})(\d)/, '$1-$2');
  input.value = v;
});

function texto(valor) {
  return (valor === null || valor === undefined || valor === '') ? '—' : valor;
}

async function buscarCnpj() {
  const cnpj = input.value.replace(/\D/g, '');

  result.hidden = true;

  if (cnpj.length !== 14) {
    setStatus('Digite um CNPJ válido com 14 dígitos.', 'error');
    return;
  }

  setStatus('Buscando...', 'loading');
  btn.disabled = true;

  try {
    const response = await fetch('https://brasilapi.com.br/api/cnpj/v1/' + cnpj);

    if (!response.ok) {
      setStatus('CNPJ não encontrado.', 'error');
      return;
    }

    const data = await response.json();

    const endereco = [
      data.logradouro,
      data.numero,
      data.bairro,
      data.municipio,
      data.uf
    ].filter(Boolean).join(', ');

    document.getElementById('r-razao').textContent = texto(data.razao_social);
    document.getElementById('r-fantasia').textContent = texto(data.nome_fantasia);
    document.getElementById('r-cnpj').textContent = texto(data.cnpj);
    document.getElementById('r-situacao').textContent = texto(data.descricao_situacao_cadastral);
    document.getElementById('r-inicio').textContent = texto(data.data_inicio_atividade);
    document.getElementById('r-atividade').textContent = texto(data.cnae_fiscal_descricao);
    document.getElementById('r-endereco').textContent = texto(endereco);
    document.getElementById('r-telefone').textContent = texto(data.ddd_telefone_1);

    setStatus('');
    result.hidden = false;
  } catch (e) {
    setStatus('Erro ao consultar o CNPJ. Verifique sua conexão e tente novamente.', 'error');
  } finally {
    btn.disabled = false;
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  buscarCnpj();
});
