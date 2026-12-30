package org.yearup.models.authentication;

import java.util.Objects;

/**
 * A role granted to a user, such as {@code ROLE_USER} or {@code ROLE_ADMIN}. Two
 * authorities are equal when their names match.
 */
public class Authority {

   private String name;

   /**
    * Returns the role name.
    *
    * @return the role name
    */
   public String getName() {
      return name;
   }

   /**
    * Sets the role name.
    *
    * @param name the role name
    */
   public void setName(String name) {
      this.name = name;
   }

   /**
    * Creates an authority.
    *
    * @param name role name, normally with the {@code ROLE_} prefix
    */
   public Authority(String name) {
      this.name = name;
   }

   /**
    * Compares authorities by name.
    *
    * @param o object to compare with
    * @return {@code true} if {@code o} is an authority with the same name
    */
   @Override
   public boolean equals(Object o) {
      if (this == o) return true;
      if (o == null || getClass() != o.getClass()) return false;
      Authority authority = (Authority) o;
      return name.equals(authority.name);
   }

   /**
    * Computes a hash code from the name.
    *
    * @return the hash code
    */
   @Override
   public int hashCode() {
      return Objects.hash(name);
   }

   /**
    * Describes the authority.
    *
    * @return a string containing the role name
    */
   @Override
   public String toString() {
      return "Authority{" +
         "name=" + name +
         '}';
   }
}
