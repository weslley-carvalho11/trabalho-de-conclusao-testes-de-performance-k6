import { SharedArray } from 'k6/data';
import { scenario } from 'k6/execution';

const nomes = new SharedArray('nomes', () => {
  return JSON.parse(open('../fixtures/nomeUsuarios.json'));
});

export function gerarNomeDeUsuario () {
    const iteracao = scenario.iterationInTest;

    const nomeBruto = nomes[iteracao % nomes.length];

    const nomeFormatado = nomeBruto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

    const agora = new Date();
    const hora = String(agora.getHours()).padStart(2, '0');
    const minuto = String(agora.getMinutes()).padStart(2, '0');
    const segundo = String(agora.getSeconds()).padStart(2, '0');
    const milissegundo = String(agora.getMilliseconds()).padStart(3, '0');

    const timestamp = `${hora}${minuto}${segundo}${milissegundo}`;

    return `${nomeFormatado}_${iteracao}_${timestamp}`;
};