// Ponto de entrada dos serviços de dados. Componentes importam daqui.
export { clientesRepository } from './repositories/clientesRepository'
export { veiculosRepository } from './repositories/veiculosRepository'
export { servicosRepository } from './repositories/servicosRepository'
export { pagamentosRepository } from './repositories/pagamentosRepository'
export { ordensRepository } from './repositories/ordensRepository'
export { isDemoMode, TABLES } from './db'
export { seedDemoData } from './seed'
