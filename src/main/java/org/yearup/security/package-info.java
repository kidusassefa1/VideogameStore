/**
 * Spring Security setup for stateless JWT authentication. Every URL is open at the
 * filter level, and the controllers enforce access with {@code @PreAuthorize}.
 */
package org.yearup.security;
