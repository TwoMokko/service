export function matchesSearch(title: string, query: string): boolean {
	return title.toLocaleLowerCase("ru").includes(query);
}
