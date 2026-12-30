import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CAvatar,
  CBadge,
  CDropdown,
  CDropdownDivider,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
} from '@coreui/react'
import { cilAccountLogout, cilPeople, cilUser } from '@coreui/icons'
import CIcon from '@coreui/icons-react'

import defaultAvatar from './../../assets/images/eduwisata.png'
import { useAuth } from '../../context/AuthContext'
import { useConfirm } from '../../context/ConfirmDialogContext'
import { useUnsavedChangesContext } from '../../context/UnsavedChangesContext'

const AppHeaderDropdown = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const confirm = useConfirm()
  const { hasUnsavedChanges, clearAllUnsavedChanges, allowNextNavigation } =
    useUnsavedChangesContext()

  const handleLogout = async () => {
    const confirmed = await confirm({
      title: 'Konfirmasi Keluar (Logout)',
      message: 'Apakah Anda yakin ingin keluar dari sesi admin CMS Eduwisata Belik Ayu?',
      details: hasUnsavedChanges
        ? 'Anda masih memiliki perubahan form yang belum disimpan. Keluar sekarang akan menghapus isi field yang belum disimpan.'
        : null,
      confirmText: 'Ya, Keluar',
      cancelText: 'Batal',
      confirmColor: 'danger',
    })
    if (!confirmed) return

    clearAllUnsavedChanges()
    allowNextNavigation()
    await logout()
    navigate('/authentication/login', { replace: true })
  }

  const avatarSrc = user?.avatar || defaultAvatar

  return (
    <CDropdown variant="nav-item">
      <CDropdownToggle placement="bottom-end" className="py-0 pe-0" caret={false}>
        <CAvatar size="md">
          <img
            src={avatarSrc}
            alt={user?.name || 'Avatar'}
            className="avatar-img"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={(e) => {
              e.currentTarget.src = defaultAvatar
            }}
          />
        </CAvatar>
      </CDropdownToggle>
      <CDropdownMenu className="pt-0" placement="bottom-end">
        <CDropdownHeader className="bg-body-secondary fw-semibold mb-2">
          <div>{user?.name || 'Admin CMS'}</div>
          <div className="small fw-normal text-body-secondary">{user?.email || ''}</div>
        </CDropdownHeader>
        <CDropdownItem as="button" type="button" onClick={() => navigate('/pengguna/profil')}>
          <CIcon icon={cilUser} className="me-2" />
          Profil Pengguna
        </CDropdownItem>
        <CDropdownItem as="button" type="button" onClick={() => navigate('/pengguna/daftar')}>
          <CIcon icon={cilPeople} className="me-2" />
          Daftar Pengguna
        </CDropdownItem>
        <CDropdownDivider />
        <CDropdownItem as="button" type="button" disabled>
          <CIcon icon={cilUser} className="me-2" />
          Role
          <CBadge color="info" className="ms-2">
            {user?.role || 'ADMIN'}
          </CBadge>
        </CDropdownItem>
        <CDropdownDivider />
        <CDropdownItem as="button" type="button" className="text-danger" onClick={handleLogout}>
          <CIcon icon={cilAccountLogout} className="me-2" />
          Keluar (Logout)
        </CDropdownItem>
      </CDropdownMenu>
    </CDropdown>
  )
}

export default AppHeaderDropdown
