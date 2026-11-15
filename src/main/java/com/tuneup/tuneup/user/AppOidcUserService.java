package com.tuneup.tuneup.user;

import java.util.HashSet;
import java.util.Set;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;

@Service
public class AppOidcUserService extends OidcUserService {

    private final UserAccountService userAccountService;

    public AppOidcUserService(UserAccountService userAccountService) {
        this.userAccountService = userAccountService;
    }

    @Override
    public OidcUser loadUser(OidcUserRequest request) throws OAuth2AuthenticationException {
        OidcUser googleUser = super.loadUser(request);
        UserAccount account = userAccountService.syncFromLogin(googleUser.getEmail(), googleUser.getFullName());

        Set<GrantedAuthority> authorities = new HashSet<>(googleUser.getAuthorities());
        authorities.add(new SimpleGrantedAuthority("ROLE_" + account.getRole().name()));
        return new DefaultOidcUser(authorities, googleUser.getIdToken(), googleUser.getUserInfo());
    }
}
