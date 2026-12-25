package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.FilterRequest;
import org.springframework.stereotype.Service;

import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import javax.persistence.TypedQuery;
import javax.persistence.criteria.*;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Service
public class AdvancedFilterService {

    @PersistenceContext
    private EntityManager em;

    public <T> List<T> filter(FilterRequest req, Class<T> clazz, Long accountId) {
        CriteriaBuilder cb = em.getCriteriaBuilder();
        CriteriaQuery<T> cq = cb.createQuery(clazz);
        Root<T> root = cq.from(clazz);

        List<Predicate> topPredicates = new ArrayList<>();

        // Always scope to the current account when provided
        if (accountId != null) {
            try {
                topPredicates.add(cb.equal(root.get("accountId"), accountId));
            } catch (IllegalArgumentException ignored) {
                // Entity doesn't have accountId — skip silently
            }
        }

        // Build the user-driven predicate tree
        if (req != null) {
            Predicate userPredicate = buildPredicate(req, cb, root);
            if (userPredicate != null) {
                topPredicates.add(userPredicate);
            }
        }

        if (!topPredicates.isEmpty()) {
            cq.where(topPredicates.toArray(new Predicate[0]));
        }

        TypedQuery<T> tq = em.createQuery(cq);
        return tq.getResultList();
    }

    // ── Recursive predicate builder ──────────────────────────────────────────

    private <T> Predicate buildPredicate(FilterRequest node, CriteriaBuilder cb, Root<T> root) {
        if (node.isGroup()) {
            List<Predicate> children = new ArrayList<>();
            for (FilterRequest child : node.getRules()) {
                Predicate p = buildPredicate(child, cb, root);
                if (p != null) children.add(p);
            }
            if (children.isEmpty()) return null;
            Predicate[] arr = children.toArray(new Predicate[0]);
            return "OR".equalsIgnoreCase(node.getCondition())
                    ? cb.or(arr)
                    : cb.and(arr);
        }

        return buildLeafPredicate(node, cb, root);
    }

    @SuppressWarnings({"unchecked", "rawtypes"})
    private <T> Predicate buildLeafPredicate(FilterRequest leaf, CriteriaBuilder cb, Root<T> root) {
        String field    = leaf.getField();
        String operator = leaf.getOperator();
        String rawValue = leaf.getValue();

        if (field == null || operator == null) return null;

        Path<?> path;
        try {
            // Support dot-notation for simple joins if needed in the future
            if (field.contains(".")) {
                String[] parts = field.split("\\.", 2);
                path = root.get(parts[0]).get(parts[1]);
            } else {
                path = root.get(field);
            }
        } catch (IllegalArgumentException e) {
            // Unknown field — skip this rule
            return null;
        }

        // Determine Java type of the path
        Class<?> javaType = path.getJavaType();

        switch (operator.toLowerCase()) {

            // ── Null / empty checks ─────────────────────────────────────────
            case "is_empty":
                return cb.or(cb.isNull(path), cb.equal(cb.trim((Expression<String>) path), ""));
            case "is_not_empty":
                return cb.and(cb.isNotNull(path), cb.notEqual(cb.trim((Expression<String>) path), ""));

            // ── String operators ────────────────────────────────────────────
            case "contains":
                return cb.like(cb.lower((Expression<String>) path),
                        "%" + safe(rawValue).toLowerCase() + "%");
            case "not_contains":
                return cb.notLike(cb.lower((Expression<String>) path),
                        "%" + safe(rawValue).toLowerCase() + "%");
            case "starts_with":
                return cb.like(cb.lower((Expression<String>) path),
                        safe(rawValue).toLowerCase() + "%");
            case "ends_with":
                return cb.like(cb.lower((Expression<String>) path),
                        "%" + safe(rawValue).toLowerCase());

            // ── Equality ────────────────────────────────────────────────────
            case "equals":
                if (isNumeric(javaType)) {
                    return cb.equal(path, parseNum(rawValue, javaType));
                }
                if (isBoolean(javaType)) {
                    return cb.equal(path, Boolean.parseBoolean(rawValue));
                }
                // String / enum equality (case-insensitive)
                return cb.equal(cb.lower((Expression<String>) path), safe(rawValue).toLowerCase());

            case "not_equals":
                if (isNumeric(javaType)) {
                    return cb.notEqual(path, parseNum(rawValue, javaType));
                }
                return cb.notEqual(cb.lower((Expression<String>) path), safe(rawValue).toLowerCase());

            // ── Numeric comparisons ─────────────────────────────────────────
            case "gt":
                return cb.gt((Expression<Number>) path, parseDouble(rawValue));
            case "gte":
                return cb.ge((Expression<Number>) path, parseDouble(rawValue));
            case "lt":
                return cb.lt((Expression<Number>) path, parseDouble(rawValue));
            case "lte":
                return cb.le((Expression<Number>) path, parseDouble(rawValue));

            // ── Between ─────────────────────────────────────────────────────
            case "between":
                if (isNumeric(javaType)) {
                    return cb.between((Expression<Double>) path,
                            parseDouble(rawValue), parseDouble(leaf.getValue2()));
                }
                // String range (e.g. date strings stored as VARCHAR)
                return cb.between((Expression<String>) path, safe(rawValue), safe(leaf.getValue2()));

            // ── IN / NOT IN ─────────────────────────────────────────────────
            case "in":
                if (rawValue == null) return null;
                List<String> inVals = Arrays.asList(rawValue.split(","));
                CriteriaBuilder.In<Object> inClause = cb.in(path);
                for (String v : inVals) inClause.value(v.trim().toLowerCase());
                return inClause;

            case "not_in":
                if (rawValue == null) return null;
                List<String> notInVals = Arrays.asList(rawValue.split(","));
                CriteriaBuilder.In<Object> notInClause = cb.in(path);
                for (String v : notInVals) notInClause.value(v.trim().toLowerCase());
                return cb.not(notInClause);

            default:
                return null;
        }
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private String safe(String s) { return s == null ? "" : s; }

    private boolean isNumeric(Class<?> t) {
        return Number.class.isAssignableFrom(t)
                || t == int.class || t == long.class
                || t == double.class || t == float.class;
    }

    private boolean isBoolean(Class<?> t) {
        return t == Boolean.class || t == boolean.class;
    }

    private double parseDouble(String s) {
        try { return Double.parseDouble(s == null ? "0" : s.trim()); }
        catch (NumberFormatException e) { return 0d; }
    }

    private Number parseNum(String s, Class<?> javaType) {
        double d = parseDouble(s);
        if (javaType == Integer.class || javaType == int.class) return (int) d;
        if (javaType == Long.class    || javaType == long.class)  return (long) d;
        if (javaType == Float.class   || javaType == float.class) return (float) d;
        return d;
    }
}