export interface BookSeed {
  title: string;
  author: string;
  description: string;
}

export const sampleBooks: BookSeed[] = [
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    description: 'A handbook of agile software craftsmanship.'
  },
  {
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt & David Thomas',
    description: 'Practical tips for modern software developers.'
  },
  {
    title: 'You Don\'t Know JS Yet',
    author: 'Kyle Simpson',
    description: 'In-depth series on JavaScript core concepts.'
  },
  {
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    description: 'Architecting reliable, scalable data systems.'
  },
  {
    title: 'Refactoring',
    author: 'Martin Fowler',
    description: 'Improving the design of existing code.'
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    description: 'Building good habits and breaking bad ones.'
  },
  {
    title: 'The Phoenix Project',
    author: 'Gene Kim',
    description: 'A novel about IT, DevOps, and helping your business win.'
  },
  {
    title: 'Deep Work',
    author: 'Cal Newport',
    description: 'Rules for focused success in a distracted world.'
  },
  {
    title: 'Hooked',
    author: 'Nir Eyal',
    description: 'How to build habit-forming products.'
  },
  {
    title: 'The Lean Startup',
    author: 'Eric Ries',
    description: 'Entrepreneurial success through experimentation.'
  }
];
