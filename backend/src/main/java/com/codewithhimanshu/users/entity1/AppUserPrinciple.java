package com.codewithhimanshu.users.entity1;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Set;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.codewithhimanshu.users.entity.Role;

public class AppUserPrinciple implements UserDetails {

	private static final long serialVersionUID = 1L;
	private AppUser u;

	public AppUserPrinciple(AppUser u) {
		super();
		this.u = u;
	}

	@Override
	public Collection<? extends GrantedAuthority> getAuthorities() {
		Set<Role> roles = u.getRoles();
		List<SimpleGrantedAuthority> authorities = new ArrayList<>();
		for (Role role : roles) {
			authorities.add(new SimpleGrantedAuthority(role.getName()));
		}
		return authorities;
	}

	@Override
	public String getPassword() {
		String passw = u.getUserPassw();
		if (passw == null || passw.trim().isEmpty()) {
			passw = u.getChangePassw();
		}
		return passw;
	}

	@Override
	public String getUsername() {

		String email = u.getEmail();
		if (email != null && !email.trim().isEmpty()) {
			return email;
		}
		return u.getUsername();
	}

	@Override
	public boolean isAccountNonExpired() {
		return true;
	}

	@Override
	public boolean isAccountNonLocked() {
		return !u.isBlocked();
	}

	@Override
	public boolean isCredentialsNonExpired() {
		return true;
	}

	@Override
	public boolean isEnabled() {
		String status = u.getStatus();
		if (status != null) {
			String s = status.trim().toUpperCase();
			if ("DEACTIVATED".equals(s) || "DELETED".equals(s) || "INACTIVE".equals(s) || "DISABLED".equals(s)) {
				return false;
			}
		}
		return true;
	}
}