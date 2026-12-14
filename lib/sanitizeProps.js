// getStaticProps/getServerSideProps require every prop to be JSON-serializable
// - `undefined` isn't valid JSON and throws. API responses can have missing
// keys ("undefined" when destructured) rather than explicit nulls, so this
// strips them at the boundary instead of hunting down every field by hand.
export function sanitizeProps(props) {
  return JSON.parse(JSON.stringify(props))
}
