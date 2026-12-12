import { useMemo } from 'react'
import { useQuery } from './useQuery'
import { clientesRepository, veiculosRepository, servicosRepository } from '../services'

/** Carrega clientes, veículos e serviços e expõe mapas por id. */
export function useLookups() {
  const { data, loading } = useQuery(async () => {
    const [clientes, veiculos, servicos] = await Promise.all([
      clientesRepository.list(),
      veiculosRepository.list(),
      servicosRepository.list(),
    ])
    return { clientes, veiculos, servicos }
  })

  return useMemo(() => {
    const clientes = data?.clientes ?? []
    const veiculos = data?.veiculos ?? []
    const servicos = data?.servicos ?? []
    return {
      loading,
      clientes,
      veiculos,
      servicos,
      clienteById: Object.fromEntries(clientes.map((c) => [c.id, c])),
      veiculoById: Object.fromEntries(veiculos.map((v) => [v.id, v])),
    }
  }, [data, loading])
}
