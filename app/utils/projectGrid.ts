// Column layout for a list of project cards, so one or two projects never look lost in a wide grid.
export const projectGridClass = (count: number) =>
  count <= 1 ? 'max-w-4xl' : count === 2 ? 'sm:grid-cols-2' : count === 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'
