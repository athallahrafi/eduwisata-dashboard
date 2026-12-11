/**
 * Sidebar Navigation Configuration
 *
 * Defines the structure and content of the sidebar navigation menu
 * for Eduwisata Belik Ayu CMS.
 *
 * @module _nav
 */

import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilCart, cilNewspaper, cilSpeedometer, cilTags, cilUser } from '@coreui/icons'
import { CNavGroup, CNavItem, CNavTitle } from '@coreui/react'

const _nav = [
  {
    component: CNavItem,
    name: 'Dashboard',
    to: '/dashboard',
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
  },
  {
    component: CNavTitle,
    name: 'CMS Landing Page',
  },
  {
    component: CNavGroup,
    name: 'Produk',
    icon: <CIcon icon={cilCart} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: 'Daftar Produk',
        to: '/produk',
      },
      {
        component: CNavItem,
        name: 'Tambah Produk',
        to: '/produk/tambah',
      },
    ],
  },
  {
    component: CNavItem,
    name: 'Kategori',
    to: '/kategori',
    icon: <CIcon icon={cilTags} customClassName="nav-icon" />,
  },
  {
    component: CNavGroup,
    name: 'Artikel',
    icon: <CIcon icon={cilNewspaper} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: 'Daftar Artikel',
        to: '/artikel',
      },
      {
        component: CNavItem,
        name: 'Tulis Artikel',
        to: '/artikel/tulis',
      },
    ],
  },
  {
    component: CNavTitle,
    name: 'Akun',
  },
  {
    component: CNavGroup,
    name: 'Pengguna',
    icon: <CIcon icon={cilUser} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: 'Login',
        to: '/authentication/login',
      },
      {
        component: CNavItem,
        name: 'Register',
        to: '/authentication/register',
      },
      {
        component: CNavItem,
        name: 'Reset Password',
        to: '/authentication/reset-password',
      },
    ],
  },
]

export default _nav
