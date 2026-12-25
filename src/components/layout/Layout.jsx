import MainNavigation from './MainNavigation.jsx'

function Layout(props) {
  return (
    <div>
      <MainNavigation />
      <main>{props.children}</main>
    </div>
  )
}

export default Layout
