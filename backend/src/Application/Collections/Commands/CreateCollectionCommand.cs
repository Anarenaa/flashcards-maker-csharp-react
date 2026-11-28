using Application.Collections.Exceptions;
using Application.Common.Interfaces.Repositories;
using Domain.Collections;
using LanguageExt;
using MediatR;

namespace Application.Collections.Commands;

public record CreateCollectionCommand : IRequest<Either<CollectionException, Collection>>
{
    public required string Name { get; init; }
    public string? Description { get; init; }
}

public class CreateCollectionCommandHandler(ICollectionRepository collectionRepository)
    : IRequestHandler<CreateCollectionCommand, Either<CollectionException, Collection>>
{
    public async Task<Either<CollectionException, Collection>> Handle(
        CreateCollectionCommand request,
        CancellationToken cancellationToken)
    {
        var trimmedName = request.Name.Trim();
        var existing = await collectionRepository.GetByName(trimmedName, cancellationToken);

        return await existing.MatchAsync(
            _ => new CollectionAlreadyExistsException(trimmedName),
            () => CreateEntity(trimmedName, request.Description, cancellationToken));
    }

    private async Task<Either<CollectionException, Collection>> CreateEntity(
        string name,
        string? description,
        CancellationToken cancellationToken)
    {
        try
        {
            var collection = Collection.New(name, description);
            return await collectionRepository.Add(collection, cancellationToken);
        }
        catch (Exception ex)
        {
            return new CollectionUnhandledException(CollectionId.Empty(), ex);
        }
    }
}
