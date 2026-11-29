import type { NewsArticle } from '../domain/newsArticle';

export interface AdminAccount {
  readonly email: string;
  readonly password: string;
  readonly roleLabel: string;
}

export const DEMO_ADMIN_ACCOUNT: AdminAccount = {
  email: 'coord.cc@unespar.edu.br',
  password: 'unespar2026',
  roleLabel: 'Coordenação de Ciência da Computação',
};

export const INITIAL_CAMPUS_NEWS: readonly NewsArticle[] = [
  {
    id: 'secomp-2026-apucarana',
    titulo: 'Semana Acadêmica de Ciência da Computação (SECOMP)',
    noticia:
      'Estão abertas as inscrições para minicursos, maratona de programação em Kotlin e palestras técnicas da SECOMP no Auditório Central da UNESPAR Campus Apucarana. A participação garante certificação de horas complementares.',
    data: '18/05/2026',
    autor: 'Coordenação de Ciência da Computação',
  },
  {
    id: 'monitoria-lfa-2026',
    titulo: 'Edital de Monitoria Bolsista em Linguagens Formais e Autômatos',
    noticia:
      'O colegiado do curso torna público o edital para seleção de monitores bolsistas e voluntários na disciplina de Linguagens Formais e Autômatos. Inscrições presenciais na secretaria acadêmica com histórico atualizado.',
    data: '12/05/2026',
    autor: 'Colegiado de Computação UNESPAR',
  },
  {
    id: 'calendario-matriculas-tcc',
    titulo: 'Calendário de Matrículas e Entrega de Propostas de TCC',
    noticia:
      'Acadêmicos do último ano devem protocolar o termo de orientação e o plano de Trabalho de Conclusão de Curso junto à coordenação até o dia 29/05/2026. Os ajustes de matrícula seguem disponíveis no portal do estudante.',
    data: '06/05/2026',
    autor: 'Secretaria Acadêmica Apucarana',
  },
  {
    id: 'oficina-web-banco-dados',
    titulo: 'Oficina de Desenvolvimento Web e Modelagem de Banco de Dados',
    noticia:
      'O Laboratório de Engenharia de Software sediará oficina prática sobre modelagem relacional, consultas otimizadas e integração com bancos NoSQL em nuvem voltada aos estudantes a partir do segundo período.',
    data: '28/04/2026',
    autor: 'Laboratório de Engenharia de Software',
  },
];
