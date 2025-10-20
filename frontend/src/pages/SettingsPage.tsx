import { useEffect, useRef, useState } from 'react'
import { saveAvatarDataUrl, saveUsername } from '@/lib/profile'
import { updateAccountAvatar } from '@/lib/auth'
import { useNavigate } from 'react-router-dom'
import { api } from '@/lib/api'
import AvatarCropper from '@/components/AvatarCropper'

export default function SettingsPage() {
	const navigate = useNavigate()
	const [username, setUsername] = useState('')
	const [email, setEmail] = useState('')
	const [oldPassword, setOldPassword] = useState('')
	const [newPassword, setNewPassword] = useState('')
	const [confirmPassword, setConfirmPassword] = useState('')
	const [deletePassword, setDeletePassword] = useState('')
	const [showDelete, setShowDelete] = useState(false)
	const [showCur, setShowCur] = useState(false)
	const [showNew, setShowNew] = useState(false)
	const [showConf, setShowConf] = useState(false)
	const [avatar, setAvatar] = useState<File | null>(null)
    const [activeTab, setActiveTab] = useState<'general' | 'security'>('general')
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement | null>(null)
    const [isCropping, setIsCropping] = useState<boolean>(false)
    const [uploadMsg, setUploadMsg] = useState<string | null>(null)

    useEffect(() => {
        api.get<{ username: string; email: string; avatar?: string | null; avatar_data_url?: string | null }>('auth/me/').then(r => {
            setUsername(r.data.username || '')
            setEmail(r.data.email || '')
            if (r.data.avatar_data_url) setAvatarPreview(r.data.avatar_data_url)
            else if (r.data.avatar) setAvatarPreview(r.data.avatar)
        }).catch(() => {})
    }, [])

	async function handleSaveProfile(e: React.FormEvent) {
		e.preventDefault()
		// TODO: Wire to backend endpoints when available
        if (avatar) {
            setUploadMsg(null)
            const form = new FormData()
            form.append('avatar', avatar)
            try {
                await api.post('auth/upload-avatar/', form)
                setUploadMsg('Avatar uploaded successfully')
            } catch {}
			// also update local cache for instant UI feedback
			const reader = new FileReader()
            reader.onload = () => {
                const url = String(reader.result || '')
                saveAvatarDataUrl(url)
                // reflect in saved accounts, if username known
                if (username) updateAccountAvatar(username, url)
            }
			reader.readAsDataURL(avatar)
		}
		saveUsername(username || '')
		console.log('Save profile', { username, email })
	}

	async function handleDeleteAccount(e: React.FormEvent) {
		e.preventDefault()
		try {
			await api.post('auth/delete-account/', { password: deletePassword })
			// Clear token and redirect to login
			try { localStorage.removeItem('auth_token') } catch {}
			delete (api.defaults.headers as any).common['Authorization']
			navigate('/login')
		} catch (err: any) {
			// could show error feedback; for now, keep the modal open
		}
	}

	async function handleChangePassword(e: React.FormEvent) {
		e.preventDefault()
		try {
			await api.post('auth/change-password/', {
				old_password: oldPassword,
				new_password: newPassword,
				confirm_password: confirmPassword,
			})
			setOldPassword('')
			setNewPassword('')
			setConfirmPassword('')
		} catch {}
	}

	return (
		<div className="max-w-5xl mx-auto">
			<div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6">
				<aside className="md:sticky md:top-4 h-max card bg-base-100 shadow">
					<ul className="menu p-3">
						<li className="menu-title"><span>Settings</span></li>
						<li><button className={activeTab === 'general' ? 'active' : ''} onClick={() => setActiveTab('general')}>General</button></li>
						<li><button className={activeTab === 'security' ? 'active' : ''} onClick={() => setActiveTab('security')}>Security</button></li>
					</ul>
				</aside>
				<main className="space-y-6">
					{activeTab === 'general' && (
					<>
					<div className="card bg-base-100 shadow">
						<div className="card-body">
							<h2 className="card-title">General</h2>
							<form className="form-control gap-3" onSubmit={handleSaveProfile}>
								<div>
									<label className="label"><span className="label-text">Profile picture</span></label>
									<div className="flex items-center gap-4">
                                        <div className="w-24 h-24 rounded-full bg-base-200 overflow-hidden flex items-center justify-center cursor-pointer" onClick={() => setIsCropping(true)}>
											{avatarPreview ? (
												<img src={avatarPreview} alt="avatar preview" className="w-full h-full object-cover" />
											) : (
												<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-10 h-10 opacity-60"><path fill="currentColor" d="M12 12a5 5 0 1 0-5-5a5 5 0 0 0 5 5m0 2c-4.42 0-8 2.239-8 5v3h16v-3c0-2.761-3.58-5-8-5"/></svg>
											)}
										</div>
										<div className="flex flex-col gap-2">
                            <input ref={fileInputRef} className="hidden" type="file" accept="image/*" onChange={(e) => {
                                const f = e.target.files?.[0] || null
                                setAvatar(f)
                                if (f) {
                                    const reader = new FileReader()
                                    reader.onload = () => {
                                        const dataUrl = String(reader.result || '')
                                        setAvatarPreview(dataUrl)
                                        setIsCropping(true)
                                    }
                                    reader.readAsDataURL(f)
                                }
                            }} />
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => fileInputRef.current?.click()}>Change photo</button>
											<span className="text-xs opacity-70">PNG or JPG, up to 2MB</span>
                            {uploadMsg && <span className="text-xs text-success">{uploadMsg}</span>}
										</div>
									</div>
								</div>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div className="col-span-full">
										<label className="label"><span className="label-text">Username</span></label>
										<input className="input input-bordered w-full" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
									</div>
									<div className="col-span-full">
										<label className="label"><span className="label-text">Email</span></label>
										<input className="input input-bordered w-full" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
									</div>
								</div>
								<div className="pt-2">
									<button className="btn btn-primary" type="submit">Save changes</button>
								</div>
					</form>
					<div className="divider"></div>
					<div>
						<h3 className="font-semibold mb-2 text-error">Danger zone</h3>
						<p className="text-sm opacity-70 mb-3">Delete your account permanently. This action cannot be undone.</p>
						<button className="btn btn-error" type="button" onClick={() => setShowDelete(true)}>Delete account</button>
					</div>
						</div>
					</div>

			{showDelete && (
				<div className="modal modal-open" onClick={() => setShowDelete(false)}>
					<div className="modal-box" onClick={e => e.stopPropagation()}>
						<h3 className="font-bold text-lg text-error">Delete account</h3>
						<p className="py-2 text-sm">Enter your current password to confirm deletion.</p>
						<form className="form-control gap-3" onSubmit={handleDeleteAccount}>
							<input className="input input-bordered w-full" type="password" placeholder="Current password" value={deletePassword} onChange={e => setDeletePassword(e.target.value)} />
							<div className="modal-action">
								<button className="btn" type="button" onClick={() => setShowDelete(false)}>Cancel</button>
								<button className="btn btn-error" type="submit">Delete</button>
							</div>
						</form>
					</div>
				</div>
			)}
                    {isCropping && (avatarPreview || true) && (
						<AvatarCropper
                            imageSrc={avatarPreview || ''}
							onCancel={() => setIsCropping(false)}
							onConfirm={(blob, dataUrl) => {
								setIsCropping(false)
								setAvatarPreview(dataUrl)
								// replace original file with cropped png
									setAvatar(new File([blob], 'avatar.png', { type: 'image/png' }))
									// also update navbar preview immediately
									try { localStorage.setItem('profile_avatar_dataurl', dataUrl) } catch {}
									try { window.dispatchEvent(new Event('profile:avatar-changed')) } catch {}
							}}
						/>
					)}
					</>
					)}
					{activeTab === 'security' && (
					<div className="card bg-base-100 shadow">
						<div className="card-body">
							<h2 className="card-title">Security</h2>
							<form className="form-control gap-3" onSubmit={handleChangePassword}>
								<div>
									<label className="label"><span className="label-text">Current password</span></label>
									<div className="relative">
										<input className="input input-bordered w-full pr-10" type={showCur ? 'text' : 'password'} placeholder="Current password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
									<button
										type="button"
										className="btn btn-ghost btn-xs absolute right-1 top-1/2 -translate-y-1/2"
										onMouseDown={() => setShowCur(true)}
										onMouseUp={() => setShowCur(false)}
										onMouseLeave={() => setShowCur(false)}
										onTouchStart={() => setShowCur(true)}
										onTouchEnd={() => setShowCur(false)}
										aria-label={showCur ? 'Hide password' : 'Show password'}
									>
											{showCur ? (
												<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M12 7a5 5 0 1 1 0 10a5 5 0 0 1 0-10m0-3c7 0 11 6 11 8s-4 8-11 8S1 14 1 12S5 4 12 4m0 2C6.477 6 3.255 9.771 2.318 12C3.255 14.229 6.477 18 12 18s8.745-3.771 9.682-6C20.745 9.771 17.523 6 12 6"/></svg>
											) : (
												<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M12 4c7 0 11 6 11 8c0 1.021-.64 2.49-1.785 3.93l1.427 1.427l-1.414 1.415l-18-18l1.414-1.415L6.686 4.1C8.1 3.713 9.722 4 12 4M3.414 4.828L5.3 6.713C2.955 8.29 1.6 10.38 1 12c.6 1.62 2.312 4.08 5.02 5.79C8.695 19.635 10.482 20 12 20c1.03 0 2.26-.202 3.518-.628l1.813 1.814l-1.414 1.414l-18-18z"/></svg>
											)}
										</button>
									</div>
								</div>
								<div>
									<label className="label"><span className="label-text">New password</span></label>
									<div className="relative">
										<input className="input input-bordered w-full pr-10" type={showNew ? 'text' : 'password'} placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
									<button
										type="button"
										className="btn btn-ghost btn-xs absolute right-1 top-1/2 -translate-y-1/2"
										onMouseDown={() => setShowNew(true)}
										onMouseUp={() => setShowNew(false)}
										onMouseLeave={() => setShowNew(false)}
										onTouchStart={() => setShowNew(true)}
										onTouchEnd={() => setShowNew(false)}
										aria-label={showNew ? 'Hide password' : 'Show password'}
									>
											{showNew ? (
												<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M12 7a5 5 0 1 1 0 10a5 5 0 0 1 0-10m0-3c7 0 11 6 11 8s-4 8-11 8S1 14 1 12S5 4 12 4m0 2C6.477 6 3.255 9.771 2.318 12C3.255 14.229 6.477 18 12 18s8.745-3.771 9.682-6C20.745 9.771 17.523 6 12 6"/></svg>
											) : (
												<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M12 4c7 0 11 6 11 8c0 1.021-.64 2.49-1.785 3.93l1.427 1.427l-1.414 1.415l-18-18l1.414-1.415L6.686 4.1C8.1 3.713 9.722 4 12 4M3.414 4.828L5.3 6.713C2.955 8.29 1.6 10.38 1 12c.6 1.62 2.312 4.08 5.02 5.79C8.695 19.635 10.482 20 12 20c1.03 0 2.26-.202 3.518-.628l1.813 1.814l-1.414 1.414l-18-18z"/></svg>
											)}
										</button>
									</div>
								</div>
								<div>
									<label className="label"><span className="label-text">Confirm new password</span></label>
									<div className="relative">
										<input className="input input-bordered w-full pr-10" type={showConf ? 'text' : 'password'} placeholder="Confirm new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
									<button
										type="button"
										className="btn btn-ghost btn-xs absolute right-1 top-1/2 -translate-y-1/2"
										onMouseDown={() => setShowConf(true)}
										onMouseUp={() => setShowConf(false)}
										onMouseLeave={() => setShowConf(false)}
										onTouchStart={() => setShowConf(true)}
										onTouchEnd={() => setShowConf(false)}
										aria-label={showConf ? 'Hide password' : 'Show password'}
									>
											{showConf ? (
												<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M12 7a5 5 0 1 1 0 10a5 5 0 0 1 0-10m0-3c7 0 11 6 11 8s-4 8-11 8S1 14 1 12S5 4 12 4m0 2C6.477 6 3.255 9.771 2.318 12C3.255 14.229 6.477 18 12 18s8.745-3.771 9.682-6C20.745 9.771 17.523 6 12 6"/></svg>
											) : (
												<svg xmlns="http://www.w3.org/0/svg" viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M12 4c7 0 11 6 11 8c0 1.021-.64 2.49-1.785 3.93l1.427 1.427l-1.414 1.415l-18-18l1.414-1.415L6.686 4.1C8.1 3.713 9.722 4 12 4M3.414 4.828L5.3 6.713C2.955 8.29 1.6 10.38 1 12c.6 1.62 2.312 4.08 5.02 5.79C8.695 19.635 10.482 20 12 20c1.03 0 2.26-.202 3.518-.628l1.813 1.814l-1.414 1.414l-18-18z"/></svg>
											)}
										</button>
									</div>
								</div>
								<div className="pt-2">
									<button className="btn btn-primary" type="submit">Update password</button>
								</div>
							</form>
						</div>
					</div>
					)}
				</main>
			</div>
			<button
				type="button"
				className="btn btn-primary fixed bottom-4 right-4 shadow-lg"
				onClick={() => navigate('/planner')}
			>
				Return to planner
			</button>
		</div>
	)
}



