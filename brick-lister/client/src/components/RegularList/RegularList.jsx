function RegularList({ items, resourceName, itemComponent: ItemComponent, ...rest }) {
  return (
    <>
      {items.map((item, i) => (
        <ItemComponent key={i} {...{ [resourceName]: item }} {...rest} />
      ))}
    </>
  )
}

export default RegularList
