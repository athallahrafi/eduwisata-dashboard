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
import {
  cilBasket,
  cilCamera,
  cilCart,
  cilColumns,
  cilCommentSquare,
  cilHandshake,
  cilImage,
  cilLayers,
  cilNewspaper,
  cilSpeedometer,
  cilTags,
  cilText,
  cilUser,
} from '@coreui/icons'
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
    component: CNavItem,
    name: 'Outlet',
    to: '/outlet',
    icon: <CIcon icon={cilBasket} customClassName="nav-icon" />,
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
    component: CNavItem,
    name: 'Testimoni',
    to: '/testimoni',
    roles: ['ADMIN'],
    icon: <CIcon icon={cilCommentSquare} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Teks Halaman',
    to: '/teks-halaman',
    icon: <CIcon icon={cilText} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Carousel',
    to: '/carousel',
    icon: <CIcon icon={cilLayers} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Sampul',
    to: '/sampul',
    icon: <CIcon icon={cilImage} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Mitra',
    to: '/mitra',
    roles: ['ADMIN'],
    icon: <CIcon icon={cilHandshake} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Instagram',
    to: '/instagram',
    roles: ['ADMIN'],
    icon: <CIcon icon={cilCamera} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Footer',
    to: '/footer',
    roles: ['ADMIN'],
    icon: <CIcon icon={cilColumns} customClassName="nav-icon" />,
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
        name: 'Profil Pengguna',
        to: '/pengguna/profil',
      },
      {
        component: CNavItem,
        name: 'Daftar Pengguna',
        to: '/pengguna/daftar',
      },
    ],
  },
]

export default _nav
