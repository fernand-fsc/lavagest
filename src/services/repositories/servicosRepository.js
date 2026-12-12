import { db, TABLES, notifyDataChange } from '../db'
import { validateServico } from '../domain/validators'

const T = TABLES.servicos

const normalize = (data) => ({
  nome: data.nome.trim(),
  descricao: data.descricao?.trim() || null,
  preco: Math.round(Number(data.preco) * 100) / 100,
  ativo: data.ativo ?? true,
})

export const servicosRepository = {
  list: () => db.list(T, { orderBy: 'nome', ascending: true }),
  listAtivos: () => db.list(T, { filter: { ativo: true }, orderBy: 'nome', ascending: true }),
  get: (id) => db.get(T, id),

  async create(data) {
    validateServico(data)
    const row = await db.insert(T, normalize(data))
    notifyDataChange(T)
    return row
  },

  async update(id, data) {
    validateServico(data)
    const row = await db.update(T, id, normalize(data))
    notifyDataChange(T)
    return row
  },

  async toggleAtivo(servico) {
    const row = await db.update(T, servico.id, { ativo: !servico.ativo })
    notifyDataChange(T)
    return row
  },
}
