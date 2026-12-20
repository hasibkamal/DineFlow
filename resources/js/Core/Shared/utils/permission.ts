/** Whether `permissions` satisfies an item's `permission` requirement (holding any one listed permission is enough; undefined always passes). */
export function can(
    permissions: string[],
    required?: string | string[],
): boolean {
    if (!required) {
        return true;
    }

    const requiredList = Array.isArray(required) ? required : [required];

    return requiredList.some((permission) => permissions.includes(permission));
}
