import { db, TABLES, notifyDataChange } from '../db'
import { validateVeiculo, ValidationError } from '../domain/validators'
import { maskPlate } from '../../utils/format'

const T = TABLES.veiculos

const normalize = (data) => ({
  cliente_id: data.cliente_id,
  placa: maskPlate(data.placa),
  marca: data.marca.trim(),
  modelo: data.modelo.trim(),
  cor: data.cor.trim(),
  ano: data.ano ? Number(data.ano) : null,
})

async function assertPlacaUnica(placa, ignoreId) {
  const all = await db.list(T)
  if (all.some((v) => v.placa === maskPlate(placa) && v.id !== ignoreId)) {
    throw new ValidationError({ placa: 'Já existe um veículo com esta placa.' })
  }
}

export const veiculosRepository = {
  list: () => db.list(T, { orderBy: 'placa', ascending: true }),
  listByCliente: (clienteId) => db.list(T, { filter: { cliente_id: clienteId }, orderBy: 'placa', ascending: true }),
  get: (id) => db.get(T, id),

  async create(data) {
    validateVeiculo(data)
    await assertPlacaUnica(data.placa)
    const row = await db.insert(T, normalize(data))
    notifyDataChange(T)
    return row
  },

  async update(id, data) {
    validateVeiculo(data)
    await assertPlacaUnica(data.placa, id)
    const row = await db.update(T, id, normalize(data))
    notifyDataChange(T)
    return row
  },

  async remove(id) {
    const ordens = await db.list(TABLES.ordens, { filter: { veiculo_id: id } })
    if (ordens.length) {
      throw new ValidationError({ veiculo: 'Veículo possui ordens de serviço e não pode ser excluído.' })
    }
    await db.remove(T, id)
    notifyDataChange(T)
  },
}
