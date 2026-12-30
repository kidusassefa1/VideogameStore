/**
 * REST controllers for the store API. Each controller maps HTTP requests to a service
 * and uses {@code @PreAuthorize} to control access. Anyone may browse the catalog.
 * Cart, profile and order endpoints require a signed-in user. Catalog changes require
 * an administrator.
 */
package org.yearup.controllers;
