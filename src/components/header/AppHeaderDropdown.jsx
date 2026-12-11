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
import { cilAccountLogout, cilCart, cilNewspaper, cilTags, cilUser } from '@coreui/icons'
import CIcon from '@coreui/icons-react'

// import avatar8 from './../../assets/images/avatars/8.jpg'
import avatar8 from './../../assets/images/eduwisata.png'

import { useAuth } from '../../context/AuthContext'

const AppHeaderDropdown = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/authentication/login', { replace: true })
  }

  return (
    <CDropdown variant="nav-item">
      <CDropdownToggle placement="bottom-end" className="py-0 pe-0" caret={false}>
        <CAvatar src={avatar8} size="md" />
      </CDropdownToggle>
      <CDropdownMenu className="pt-0" placement="bottom-end">
        <CDropdownHeader className="bg-body-secondary fw-semibold mb-2">
          <div>{user?.name || 'Admin CMS'}</div>
          <div className="small fw-normal text-body-secondary">{user?.email || ''}</div>
        </CDropdownHeader>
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
