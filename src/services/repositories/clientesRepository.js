import { db, TABLES, notifyDataChange } from '../db'
import { validateCliente, ValidationError } from '../domain/validators'
import { onlyDigits } from '../../utils/format'

const T = TABLES.clientes

const normalize = (data) => ({
  nome: data.nome.trim(),
  telefone: onlyDigits(data.telefone),
  cpf: data.cpf ? onlyDigits(data.cpf) : null,
})

export const clientesRepository = {
  list: () => db.list(T, { orderBy: 'nome', ascending: true }),
  get: (id) => db.get(T, id),

  async create(data) {
    validateCliente(data)
    const row = await db.insert(T, normalize(data))
    notifyDataChange(T)
    return row
  },

  async update(id, data) {
    validateCliente(data)
    const row = await db.update(T, id, normalize(data))
    notifyDataChange(T)
    return row
  },

  async remove(id) {
    const ordens = await db.list(TABLES.ordens, { filter: { cliente_id: id } })
    if (ordens.length) {
      throw new ValidationError({ cliente: 'Cliente possui ordens de serviço e não pode ser excluído.' })
    }
    const veiculos = await db.list(TABLES.veiculos, { filter: { cliente_id: id } })
    await Promise.all(veiculos.map((v) => db.remove(TABLES.veiculos, v.id)))
    await db.remove(T, id)
    notifyDataChange(T)
  },
}
