export function displayGameVersion(packageVersion: string): string {
  return `V${packageVersion.replace('+hotfix.', '.')}`;
}
