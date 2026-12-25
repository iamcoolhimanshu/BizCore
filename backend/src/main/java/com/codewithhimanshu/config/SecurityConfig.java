package com.codewithhimanshu.config;

import java.util.Arrays;
import java.util.concurrent.TimeUnit;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.CacheManager;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.config.annotation.method.configuration.EnableGlobalMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.builders.WebSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityConfigurerAdapter;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.access.channel.ChannelProcessingFilter;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.github.benmanes.caffeine.cache.Caffeine;
import com.codewithhimanshu.logging.NoLogging;

@Configuration
@EnableWebSecurity
@EnableGlobalMethodSecurity(prePostEnabled = true)
public class SecurityConfig extends WebSecurityConfigurerAdapter {

    @Autowired
    private UserDetailsService userDetailsService;

    @Autowired
    private JwtAuthenticationEntryPoint unauthorizedHandler;

    @Autowired
    private OAuthSuccessHandler oAuthSuccessHandler;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Bean
    protected CorsConfigurationSource corsConfigurationSource() {
        final CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(Arrays.asList(
            "http://localhost:3000",
            "http://localhost:2003",
            "http://127.0.0.1:2003",
            "http://157.66.191.31:30174",
            "http://157.66.191.31:30177",
            "http://157.66.191.31:30178"
        ));

        configuration.setAllowedMethods(Arrays.asList(
            "HEAD", "GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"
        ));

        configuration.setAllowCredentials(true);

        configuration.setAllowedHeaders(Arrays.asList(
            "Authorization", "Accept", "Cache-Control", "Content-Type",
            "Origin", "ajax", "x-csrf-token", "x-requested-with",
            "X-Requested-With", "Accept-Encoding", "Accept-Language",
            "Host", "Referer", "Connection", "User-Agent",
            "Idempotency-Key", "idempotency-key", "x-account-id", "X-Account-Id"
        ));

        configuration.setExposedHeaders(Arrays.asList("Authorization", "Idempotency-Key", "idempotency-key"));
        configuration.setMaxAge(3600L);

        final UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @NoLogging
    @Override
    @Bean
    public AuthenticationManager authenticationManagerBean() throws Exception {
        return super.authenticationManagerBean();
    }

    @NoLogging
    @Autowired
    public void globalUserDetails(AuthenticationManagerBuilder auth) throws Exception {
        auth.userDetailsService(userDetailsService).passwordEncoder(encoder());
    }

    @NoLogging
    @Bean
    public JwtAuthenticationFilter authenticationTokenFilterBean() throws Exception {
        return new JwtAuthenticationFilter();
    }

    @NoLogging
    @Override
    public void configure(WebSecurity web) throws Exception {
        web.ignoring().antMatchers(
            "/", "/resources/**", "/static/**", "/webui/**", "/h2-console/**",
            "/configuration/**", "/swagger-ui/**", "/swagger-resources/**",
            "/webjars/**", "/api-docs", "/api-docs/**", "/v2/api-docs/**",
            "/*.html", "/**/*.html", "/**/*.css", "/**/*.js",
            "/**/*.png", "/**/*.jpg", "/**/*.jpeg", "/**/*.gif", "/**/*.svg", "/**/*.webp",
            "/uploads/**", "/Files/**", "/error",
            "/sm/app-master/public/**", "/sm/app-master/branding/**", "/**/*.apk",
            "/api/public/feedback/**", "/public/feedback/**"
        );
    }

    @NoLogging
    @Override
    protected void configure(HttpSecurity http) throws Exception {
        http.csrf().disable()
            .addFilterBefore(new CorsFilter(), ChannelProcessingFilter.class)

            .cors().and()

            .authorizeRequests()
                .antMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .antMatchers("/Documents/download/**").permitAll()
                .antMatchers(HttpMethod.GET, "/Files/**").permitAll()
                .antMatchers(HttpMethod.GET, "/uploads/**").permitAll()
                .antMatchers(HttpMethod.GET, "/sm/app-master/branding/**").permitAll()
                .antMatchers(HttpMethod.GET, "/sm/app-master/public/**").permitAll()
                .antMatchers(HttpMethod.GET, "/pos/app-master/public/**").permitAll()
                .antMatchers(HttpMethod.GET, "/pos/app-master/base-apk-info").permitAll()
                .antMatchers(HttpMethod.GET, "/sm/news/public-feed").permitAll()
                .antMatchers("/token/**").permitAll()
                .antMatchers("/log2/**").permitAll()
                .antMatchers("/auth/**").permitAll()
                .antMatchers("/oauth2/**").permitAll()
                .antMatchers("/login/oauth2/**").permitAll()
                .antMatchers("/public/book/**").permitAll()
                .antMatchers("/public/careers/**").permitAll()
                .antMatchers("/public/candidate-verification/**").permitAll()
                .antMatchers("/api/public/feedback/**", "/public/feedback/**").permitAll()
                .antMatchers("/api/api_gateway/**").authenticated()
                .antMatchers("/api/webhook/**").authenticated()
                .antMatchers("/api/document_sequence/**").authenticated()
                .antMatchers("/api/integration/**").authenticated()
                .antMatchers("/api/workflow/**").authenticated()
                .antMatchers("/api/**").permitAll()
                .antMatchers("/leadscraping/extension/capture").permitAll()
                .antMatchers("/leadscraping/extension/capture-bulk").permitAll()
                .antMatchers("/downloads/**").permitAll()
                .antMatchers(HttpMethod.POST, "/leadscraping/raw-leads/public/submit").permitAll()
                .anyRequest().authenticated()

            .and()
                .exceptionHandling().authenticationEntryPoint(unauthorizedHandler)

            .and()
               
                .sessionManagement().sessionCreationPolicy(SessionCreationPolicy.STATELESS)

            .and()
                .oauth2Login()
                .successHandler(oAuthSuccessHandler)
                .failureUrl(frontendUrl + "/login?error=oauth_failed");

        http.addFilterBefore(authenticationTokenFilterBean(), UsernamePasswordAuthenticationFilter.class);
    }

    @NoLogging
    @Bean
    public BCryptPasswordEncoder encoder() {
        return new BCryptPasswordEncoder() {
            @Override
            public boolean matches(CharSequence rawPassword, String encodedPassword) {
                if (encodedPassword != null && encodedPassword.startsWith("$2a$")) {
                    return super.matches(rawPassword, encodedPassword);
                }
                return rawPassword.toString().equals(encodedPassword);
            }
        };
    }

    @Bean
    public Caffeine caffeineConfig() {
        return Caffeine.newBuilder().expireAfterWrite(60, TimeUnit.MINUTES);
    }

    @Bean
    public CacheManager cacheManager(Caffeine caffeine) {
        CaffeineCacheManager caffeineCacheManager = new CaffeineCacheManager();
        caffeineCacheManager.setCaffeine(caffeine);
        return caffeineCacheManager;
    }
}