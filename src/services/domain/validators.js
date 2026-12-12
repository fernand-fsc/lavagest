import { onlyDigits, maskPlate } from '../../utils/format'

export class ValidationError extends Error {
  constructor(errors) {
    super(Object.values(errors)[0])
    this.name = 'ValidationError'
    this.errors = errors
  }
}

const throwIf = (errors) => {
  if (Object.keys(errors).length) throw new ValidationError(errors)
}

export const isValidCPF = (cpf) => {
  const d = onlyDigits(cpf)
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false
  const calc = (len) => {
    let sum = 0
    for (let i = 0; i < len; i++) sum += Number(d[i]) * (len + 1 - i)
    const r = (sum * 10) % 11
    return r === 10 ? 0 : r
  }
  return calc(9) === Number(d[9]) && calc(10) === Number(d[10])
}

export const isValidPlate = (plate) => /^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(maskPlate(plate))

export function validateCliente(data) {
  const errors = {}
  if (!data.nome?.trim()) errors.nome = 'Informe o nome do cliente.'
  if (onlyDigits(data.telefone).length < 10) errors.telefone = 'Informe um telefone válido.'
  if (data.cpf && !isValidCPF(data.cpf)) errors.cpf = 'CPF inválido.'
  throwIf(errors)
}

export function validateVeiculo(data) {
  const errors = {}
  if (!data.cliente_id) errors.cliente_id = 'Selecione o cliente.'
  if (!isValidPlate(data.placa)) errors.placa = 'Placa inválida (ex.: ABC1D23 ou ABC-1234).'
  if (!data.marca?.trim()) errors.marca = 'Informe a marca.'
  if (!data.modelo?.trim()) errors.modelo = 'Informe o modelo.'
  if (!data.cor?.trim()) errors.cor = 'Informe a cor.'
  const ano = Number(data.ano)
  if (data.ano && (ano < 1900 || ano > new Date().getFullYear() + 1)) errors.ano = 'Ano inválido.'
  throwIf(errors)
}

export function validateServico(data) {
  const errors = {}
  if (!data.nome?.trim()) errors.nome = 'Informe o nome do serviço.'
  if (!(Number(data.preco) > 0)) errors.preco = 'Informe um preço maior que zero.'
  throwIf(errors)
}

export function validateOrdem(data) {
  const errors = {}
  if (!data.cliente_id) errors.cliente_id = 'Selecione o cliente.'
  if (!data.veiculo_id) errors.veiculo_id = 'Selecione o veículo.'
  if (!data.itens?.length) errors.itens = 'Selecione ao menos um serviço.'
  throwIf(errors)
}
